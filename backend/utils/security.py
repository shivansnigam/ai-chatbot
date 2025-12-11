# utils/security.py
import os
import re
from datetime import datetime, timedelta
from dotenv import load_dotenv
import jwt
from passlib.context import CryptContext
from typing import Optional

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET") or "change_me"
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES") or 60 * 24 * 7
)

pwd_context = CryptContext(schemes=["bcrypt_sha256"], deprecated="auto")


def is_password_valid(password: str) -> bool:
    if not password:
        return False
    pattern = r"^(?=.*[A-Za-z])(?=.*\d).{8,64}$"
    if not re.match(pattern, password):
        return False
    return True


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return pwd_context.verify(plain, hashed)
    except Exception:
        return False


def create_access_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"user_id": str(user_id), "exp": expire}
    token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
    if isinstance(token, bytes):
        token = token.decode("utf-8")
    return token


def decode_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload.get("user_id")
    except Exception:
        return None
