# schemas/session_schemas.py
from pydantic import BaseModel

class CreateSessionOut(BaseModel):
    session_id: str

class CloseSessionIn(BaseModel):
    session_id: str
