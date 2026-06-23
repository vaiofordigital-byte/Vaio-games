"""Public users + creators routes."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query

from auth import get_current_user, get_current_user_optional
from db import get_db, now_iso
from models import UpdateProfileIn

router = APIRouter(prefix="/users", tags=["users"])


def _strip_user(u: dict) -> dict:
    u = {k: v for k, v in u.items() if k not in ("password_hash",) and not k.startswith("_")}
    return u


@router.put("/me")
async def update_me(payload: UpdateProfileIn, user: dict = Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        return _strip_user(user)
    if "username" in updates:
        updates["username"] = updates["username"].lower().strip()
        clash = await db.users.find_one({"username": updates["username"], "id": {"$ne": user["id"]}})
        if clash:
            raise HTTPException(status_code=409, detail="Username taken")
    updates["updated_at"] = now_iso()
    await db.users.update_one({"id": user["id"]}, {"$set": updates})
    updated = await db.users.find_one({"id": user["id"]}, {"_id": 0, "password_hash": 0})
    return updated


@router.get("/{username}")
async def public_profile(username: str, user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    u = await db.users.find_one({"username": username.lower()}, {"_id": 0, "password_hash": 0, "email": 0})
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    # Counts
    prompts_count = await db.prompts.count_documents({"creator_id": u["id"], "status": "approved"})
    likes_received = 0
    cursor = db.prompts.find({"creator_id": u["id"], "status": "approved"}, {"likes": 1})
    async for p in cursor:
        likes_received += p.get("likes", 0)
    return {
        **u,
        "prompts_count": prompts_count,
        "likes_received": likes_received,
    }


@router.get("/{username}/prompts")
async def user_prompts(username: str, limit: int = Query(24, ge=1, le=60)):
    db = get_db()
    u = await db.users.find_one({"username": username.lower()}, {"_id": 0, "password_hash": 0})
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    items = await db.prompts.find({"creator_id": u["id"], "status": "approved"}, {"_id": 0, "prompt_text": 0}).sort([("created_at", -1)]).limit(limit).to_list(limit)
    return {"items": items}
