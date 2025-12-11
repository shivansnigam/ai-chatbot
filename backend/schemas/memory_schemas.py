# schemas/memory_schemas.py
from pydantic import BaseModel
from typing import List, Literal


class MessageItem(BaseModel):
    role: Literal["user", "assistant", "system"]
    text: str


class MemoryAppendIn(BaseModel):
    session_id: str
    messages: List[MessageItem]
