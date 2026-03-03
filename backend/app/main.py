from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pgvector.psycopg2 import register_vector
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import memory, models, schemas
from app.db import engine, get_db

app = FastAPI(title="AI Memory Platform API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup() -> None:
    with engine.begin() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
    raw_conn = engine.raw_connection()
    register_vector(raw_conn)
    raw_conn.close()
    models.Base.metadata.create_all(bind=engine)


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/memories", response_model=schemas.MemoryRead)
def add_memory(payload: schemas.MemoryCreate, db: Session = Depends(get_db)):
    return memory.create_memory(db, payload.user_id, payload.content)


@app.get("/memories", response_model=list[schemas.MemoryRead])
def get_memories(
    user_id: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return memory.list_memories(db, user_id=user_id, limit=limit)


@app.get("/search", response_model=schemas.SearchResponse)
def search(
    q: str = Query(..., min_length=1),
    user_id: str | None = Query(default=None),
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    results = memory.search_memories(db, query=q, user_id=user_id, limit=limit)
    return schemas.SearchResponse(results=results)
