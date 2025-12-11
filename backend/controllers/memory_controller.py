# controllers/memory_controller.py
from fastapi import APIRouter, Depends, HTTPException
from middleware.auth_middleware import get_current_user
from config.db import db
import datetime
from utils.logger import logger

router = APIRouter()


@router.post("/")
async def append_memory(payload: dict, user_id: str = Depends(get_current_user)):
    session_id = payload.get("session_id")
    messages = payload.get("messages")

    if not session_id or not messages:
        raise HTTPException(status_code=400, detail="session_id and messages required")

    for m in messages:
        m["created_at"] = datetime.datetime.utcnow()

    await db["memories"].update_one(
        {"user_id": user_id, "session_id": session_id},
        {
            "$push": {"messages": {"$each": messages}},
            "$set": {"updated_at": datetime.datetime.utcnow()},
        },
        upsert=True,
    )

    logger.info(f"Memory appended for session {session_id} user {user_id}")
    return {"success": True, "ok": True}


@router.get("/")
async def fetch_memory(
    session_id: str | None = None, user_id: str = Depends(get_current_user)
):
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    doc = await db["memories"].find_one({"user_id": user_id, "session_id": session_id})
    if not doc:
        logger.info(f"No memory for session {session_id} user {user_id}")
        return {
            "user_id": user_id,
            "session_id": session_id,
            "messages": [],
        }

    logger.info(f"Memory fetched for session {session_id} user {user_id}")
    return {
        "user_id": user_id,
        "session_id": session_id,
        "messages": doc.get("messages", []),
    }


@router.delete("/")
async def clear_memory(payload: dict, user_id: str = Depends(get_current_user)):
    session_id = payload.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    await db["memories"].delete_one({"user_id": user_id, "session_id": session_id})
    logger.info(f"Memory cleared for session {session_id} user {user_id}")
    return {"success": True, "ok": True}
