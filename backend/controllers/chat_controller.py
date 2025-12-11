# controllers/chat_controller.py
from fastapi import APIRouter, Depends, HTTPException
from middleware.auth_middleware import get_current_user
from config.db import db
from utils.openai_client import generate_reply
from utils.logger import logger
import datetime

router = APIRouter()


@router.post("/respond")
async def respond(payload: dict, user_id: str = Depends(get_current_user)):
    session_id = payload.get("session_id")
    message = payload.get("message")

    if not session_id or not message:
        raise HTTPException(status_code=400, detail="session_id and message required")

    mem = await db["memories"].find_one({"user_id": user_id, "session_id": session_id})
    memory_messages = mem.get("messages", []) if mem else []
    memory_tail = memory_messages[-8:] if memory_messages else []

    q = " ".join(message.split()[:6])
    regex = {"$regex": q, "$options": "i"} if q.strip() else None
    if regex:
        kb_cursor = (
            db["knowledge"]
            .find({"$or": [{"title": regex}, {"content": regex}, {"tags": regex}]})
            .limit(5)
        )
    else:
        kb_cursor = db["knowledge"].find().limit(5)

    kb_items = []
    async for k in kb_cursor:
        kb_items.append({"title": k.get("title"), "content": k.get("content")})

    system_prompt = "You are a helpful assistant. Use the knowledge base and memory."
    messages = [{"role": "system", "content": system_prompt}]

    for m in memory_tail:
        messages.append({"role": m.get("role", "user"), "content": m.get("text", "")})

    if kb_items:
        kb_text = "\n\n".join(
            [f"Title: {k['title']}\n{k['content']}" for k in kb_items]
        )
        messages.append(
            {"role": "system", "content": f"Reference Knowledge:\n{kb_text}"}
        )

    messages.append({"role": "user", "content": message})

    try:
        reply = await generate_reply(messages, max_tokens=512, temperature=0.2)
    except Exception as e:
        logger.exception("Groq error while generating reply")
        raise HTTPException(status_code=500, detail=f"Groq error: {str(e)}")

    now = datetime.datetime.utcnow()
    user_msg = {"role": "user", "text": message, "created_at": now}
    assistant_msg = {"role": "assistant", "text": reply, "created_at": now}
    await db["memories"].update_one(
        {"user_id": user_id, "session_id": session_id},
        {
            "$push": {"messages": {"$each": [user_msg, assistant_msg]}},
            "$set": {"updated_at": now},
        },
        upsert=True,
    )

    used_kb = [{"title": k["title"]} for k in kb_items]
    logger.info(
        f"Chat respond session={session_id} user={user_id} kb_count={len(used_kb)}"
    )
    return {"success": True, "reply": reply, "used_knowledge": used_kb}
