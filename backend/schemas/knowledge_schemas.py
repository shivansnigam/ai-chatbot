# schemas/knowledge_schemas.py
from pydantic import BaseModel
from typing import List, Optional


class KnowledgeIn(BaseModel):
    title: str
    content: str
    tags: Optional[List[str]] = []


class KnowledgeOut(KnowledgeIn):
    id: str
