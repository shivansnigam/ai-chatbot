# middleware/auth_middleware.py
from fastapi import Request, HTTPException
from utils.security import decode_token
from utils.logger import logger


async def get_current_user(request: Request):
    auth = request.headers.get("Authorization")
    if not auth:
        logger.info("Missing Authorization header")
        raise HTTPException(status_code=401, detail="Missing Authorization header")

    try:
        scheme, token = auth.split()
    except ValueError:
        logger.info("Invalid Authorization header format")
        raise HTTPException(status_code=401, detail="Invalid Authorization header")

    if scheme.lower() != "bearer":
        logger.info("Unsupported auth scheme")
        raise HTTPException(status_code=401, detail="Invalid Authorization header")

    user_id = decode_token(token)
    if not user_id:
        logger.info("Invalid or expired token")
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    logger.info(f"Authenticated user {user_id}")
    return user_id
