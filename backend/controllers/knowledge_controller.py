# controllers/knowledge_controller.py
from fastapi import APIRouter, Depends, HTTPException
from middleware.auth_middleware import get_current_user
from config.db import db
from bson import ObjectId
import datetime
from utils.logger import logger

router = APIRouter()


@router.post("/")
async def create_knowledge(payload: dict, user_id: str = Depends(get_current_user)):
    title = payload.get("title")
    content = payload.get("content")
    tags = payload.get("tags", [])

    if not title or not content:
        raise HTTPException(status_code=400, detail="title and content required")

    doc = {
        "title": title,
        "content": content,
        "tags": tags,
        "created_at": datetime.datetime.utcnow(),
    }
    res = await db["knowledge"].insert_one(doc)
    knowledge_id = str(res.inserted_id)

    logger.info(f"Knowledge created {knowledge_id} by user {user_id}")
    return {"success": True, "id": knowledge_id}


@router.get("/")
async def list_knowledge(q: str | None = None, user_id: str = Depends(get_current_user)):
    if q:
        regex = {"$regex": q, "$options": "i"}
        cursor = db["knowledge"].find(
            {"$or": [{"title": regex}, {"content": regex}, {"tags": regex}]}
        )
    else:
        cursor = db["knowledge"].find().sort("created_at", -1).limit(200)

    items = []
    async for d in cursor:
        items.append(
            {
                "id": str(d["_id"]),
                "title": d["title"],
                "content": d["content"],
                "tags": d.get("tags", []),
            }
        )

    logger.info(f"Knowledge list for user {user_id}, count={len(items)}, q={q}")
    return items


@router.get("/{item_id}")
async def get_knowledge(item_id: str, user_id: str = Depends(get_current_user)):
    try:
        obj_id = ObjectId(item_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")

    doc = await db["knowledge"].find_one({"_id": obj_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")

    logger.info(f"Knowledge fetched {item_id} for user {user_id}")
    return {
        "id": str(doc["_id"]),
        "title": doc["title"],
        "content": doc["content"],
        "tags": doc.get("tags", []),
    }
