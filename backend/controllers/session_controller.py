# controllers/session_controller.py
from fastapi import Depends, HTTPException
from middleware.auth_middleware import get_current_user
from config.db import db
from uuid import uuid4
import datetime
from utils.logger import logger


async def create_session(user_id: str = Depends(get_current_user)):
    session_id = str(uuid4())
    doc = {
        "user_id": user_id,
        "session_id": session_id,
        "active": True,
        "created_at": datetime.datetime.utcnow(),
    }
    await db["sessions"].insert_one(doc)
    logger.info(f"Session created {session_id} for user {user_id}")
    return {"success": True, "message": "Session created", "session_id": session_id}


async def close_session(payload: dict, user_id: str = Depends(get_current_user)):
    session_id = payload.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    await db["sessions"].update_one(
        {"user_id": user_id, "session_id": session_id},
        {"$set": {"active": False}},
    )
    logger.info(f"Session closed {session_id} for user {user_id}")
    return {"success": True, "message": "Session closed"}


async def list_sessions(user_id: str = Depends(get_current_user)):
    cursor = (
        db["sessions"]
        .find({"user_id": user_id})
        .sort("created_at", -1)
        .limit(100)
    )
    items = []
    async for doc in cursor:
        items.append(
            {
                "session_id": doc.get("session_id"),
                "active": bool(doc.get("active", False)),
                "created_at": (
                    doc.get("created_at").isoformat()
                    if doc.get("created_at")
                    else None
                ),
            }
        )

    logger.info(f"Sessions listed for user {user_id}: {len(items)}")
    return {"success": True, "sessions": items}
