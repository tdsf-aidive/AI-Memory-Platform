import hashlib

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import settings
from app.models import Memory


def deterministic_embedding(text: str, dim: int) -> list[float]:
    digest = hashlib.sha256(text.encode("utf-8")).digest()
    values: list[float] = []
    for i in range(dim):
        byte = digest[i % len(digest)]
        values.append((byte / 127.5) - 1.0)
    return values


def create_memory(db: Session, user_id: str, content: str) -> Memory:
    emb = deterministic_embedding(content, settings.vector_dim)
    memory = Memory(user_id=user_id, content=content, embedding=emb)
    db.add(memory)
    db.commit()
    db.refresh(memory)
    return memory


def list_memories(db: Session, user_id: str | None = None, limit: int = 50) -> list[Memory]:
    stmt = select(Memory).order_by(Memory.created_at.desc()).limit(limit)
    if user_id:
        stmt = stmt.where(Memory.user_id == user_id)
    return list(db.scalars(stmt))


def search_memories(db: Session, query: str, user_id: str | None = None, limit: int = 10) -> list[Memory]:
    query_emb = deterministic_embedding(query, settings.vector_dim)
    stmt = select(Memory)
    if user_id:
        stmt = stmt.where(Memory.user_id == user_id)
    stmt = stmt.order_by(Memory.embedding.cosine_distance(query_emb)).limit(limit)
    return list(db.scalars(stmt))
