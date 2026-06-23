"""VAIO Prompts - FastAPI entry point.

Bootstraps Mongo, indexes, seeds defaults (admin + sample creator + sample prompts),
mounts all /api routers, serves /api/uploads/* (AI-generated previews).
"""
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# Local imports (after env loaded)
from db import close_db, ensure_indexes, get_db, init_db, seed_defaults  # noqa: E402
from routers.auth_routes import router as auth_router  # noqa: E402
from routers.prompts import router as prompts_router  # noqa: E402
from routers.users import router as users_router  # noqa: E402
from routers.me import router as me_router  # noqa: E402
from routers.meta import router as meta_router  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("vaio")

app = FastAPI(title="VAIO Prompts API", version="0.1.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static uploads (AI-generated preview images)
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# Main API router
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"name": "VAIO Prompts API", "version": "0.1.0", "status": "ok"}


@api_router.get("/health")
async def health():
    db = get_db()
    try:
        await db.command("ping")
        return {"status": "ok", "db": "ok"}
    except Exception as e:
        return {"status": "degraded", "db": str(e)}


# Serve uploaded images under /api/uploads/*
@api_router.get("/uploads/{file_id}")
async def serve_upload(file_id: str):
    # Basic safety: only allow chars/digits/dot/hyphen
    safe = "".join(ch for ch in file_id if ch.isalnum() or ch in (".", "-", "_"))
    p = UPLOAD_DIR / safe
    if not p.exists() or not p.is_file():
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(p)


# Mount sub-routers
api_router.include_router(auth_router)
api_router.include_router(prompts_router)
api_router.include_router(users_router)
api_router.include_router(me_router)
api_router.include_router(meta_router)

app.include_router(api_router)


@app.on_event("startup")
async def on_startup():
    db = init_db()
    await ensure_indexes(db)
    await seed_defaults(db)
    logger.info("VAIO Prompts API ready. DB=%s", db.name)


@app.on_event("shutdown")
async def on_shutdown():
    close_db()
