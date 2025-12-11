# controllers/auth_controller.py
from fastapi import APIRouter, HTTPException
from config.db import db
from utils.security import hash_password, verify_password, create_access_token, is_password_valid
from utils.logger import logger
import datetime
import re

router = APIRouter()

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


@router.post("/register")
async def register(payload: dict):
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    name = (payload.get("name") or "").strip()

    if not name or not email or not password:
        raise HTTPException(status_code=400, detail="Name, email and password are required")

    if len(name) < 3:
        raise HTTPException(status_code=400, detail="Name must be at least 3 characters long")

    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Invalid email format")

    if not is_password_valid(password):
        raise HTTPException(
            status_code=400,
            detail="Password must be 8–64 characters and contain at least one letter and one number",
        )

    exists = await db["users"].find_one({"email": email})
    if exists:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(password)
    res = await db["users"].insert_one(
        {
            "name": name,
            "email": email,
            "password": hashed,
            "created_at": datetime.datetime.utcnow(),
        }
    )
    user_id = str(res.inserted_id)
    token = create_access_token(user_id)

    logger.info(f"User registered {email} ({user_id})")
    return {"success": True, "token": token, "user_id": user_id}


@router.post("/login")
async def login(payload: dict):
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password are required")

    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Invalid email format")

    user = await db["users"].find_one({"email": email})
    if not user:
        logger.info(f"Login failed, user not found {email}")
        raise HTTPException(status_code=400, detail="Invalid credentials")

    if not verify_password(password, user["password"]):
        logger.info(f"Login failed, wrong password {email}")
        raise HTTPException(status_code=400, detail="Invalid credentials")

    user_id = str(user["_id"])
    token = create_access_token(user_id)

    logger.info(f"User logged in {email} ({user_id})")
    return {"success": True, "token": token, "user_id": user_id}
