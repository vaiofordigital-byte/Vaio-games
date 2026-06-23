"""Prompt CRUD, search, filter, browse."""
import uuid
import re
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from auth import get_current_user, get_current_user_optional
from db import get_db, now_iso
from models import PromptCreateIn, PromptUpdateIn

router = APIRouter(prefix="/prompts", tags=["prompts"])


def _slugify(s: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", s).strip().lower()
    s = re.sub(r"[\s_-]+", "-", s)
    return s[:80] or str(uuid.uuid4())[:8]


def _strip(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


async def _enrich(doc: dict, user: Optional[dict]) -> dict:
    """Attach is_liked / is_saved / is_owned for current user."""
    db = get_db()
    if user:
        is_liked = await db.likes.find_one({"user_id": user["id"], "prompt_id": doc["id"]}) is not None
        is_saved = await db.saves.find_one({"user_id": user["id"], "prompt_id": doc["id"]}) is not None
        is_owned = doc.get("creator_id") == user["id"]
    else:
        is_liked = is_saved = is_owned = False
    doc["is_liked"] = is_liked
    doc["is_saved"] = is_saved
    doc["is_owned"] = is_owned
    return doc


@router.get("")
async def list_prompts(
    q: Optional[str] = None,
    category: Optional[str] = None,
    model: Optional[str] = None,
    style: Optional[str] = None,
    tag: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    creator: Optional[str] = None,
    sort: str = Query("trending", regex="^(trending|new|popular|price_asc|price_desc|top_rated)$"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=60),
    user: Optional[dict] = Depends(get_current_user_optional),
):
    db = get_db()
    query: dict = {"status": "approved"}
    if category:
        query["category"] = category
    if model:
        query["model"] = model
    if style:
        query["style_tags"] = style
    if tag:
        query["tags"] = tag
    if creator:
        query["creator_username"] = creator
    if min_price is not None or max_price is not None:
        price_q: dict = {}
        if min_price is not None:
            price_q["$gte"] = min_price
        if max_price is not None:
            price_q["$lte"] = max_price
        query["price_usd"] = price_q
    if q:
        # Use text search if possible, fallback to regex
        query["$or"] = [
            {"title": {"$regex": re.escape(q), "$options": "i"}},
            {"description": {"$regex": re.escape(q), "$options": "i"}},
            {"tags": {"$regex": re.escape(q), "$options": "i"}},
        ]

    sort_map = {
        "trending": [("trending", -1), ("likes", -1), ("views", -1)],
        "new": [("created_at", -1)],
        "popular": [("views", -1), ("likes", -1)],
        "price_asc": [("price_usd", 1)],
        "price_desc": [("price_usd", -1)],
        "top_rated": [("rating_avg", -1), ("rating_count", -1)],
    }
    sort_pipeline = sort_map[sort]
    skip = (page - 1) * limit
    cursor = db.prompts.find(query, {"_id": 0, "prompt_text": 0}).sort(sort_pipeline).skip(skip).limit(limit)
    items = await cursor.to_list(limit)
    total = await db.prompts.count_documents(query)
    items = [await _enrich(i, user) for i in items]
    return {"items": items, "total": total, "page": page, "limit": limit}


@router.get("/featured")
async def featured(limit: int = 8, user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    items = await db.prompts.find({"status": "approved", "featured": True}, {"_id": 0, "prompt_text": 0}).limit(limit).to_list(limit)
    items = [await _enrich(i, user) for i in items]
    return {"items": items}


@router.get("/trending")
async def trending(limit: int = 12, user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    items = await db.prompts.find({"status": "approved"}, {"_id": 0, "prompt_text": 0}).sort([("likes", -1), ("views", -1)]).limit(limit).to_list(limit)
    items = [await _enrich(i, user) for i in items]
    return {"items": items}


@router.get("/new")
async def newest(limit: int = 12, user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    items = await db.prompts.find({"status": "approved"}, {"_id": 0, "prompt_text": 0}).sort([("created_at", -1)]).limit(limit).to_list(limit)
    items = [await _enrich(i, user) for i in items]
    return {"items": items}


@router.get("/best-selling")
async def best_selling(limit: int = 12, user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    items = await db.prompts.find({"status": "approved"}, {"_id": 0, "prompt_text": 0}).sort([("purchases", -1), ("likes", -1)]).limit(limit).to_list(limit)
    items = [await _enrich(i, user) for i in items]
    return {"items": items}


@router.get("/{prompt_id}")
async def get_prompt(prompt_id: str, user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    p = await db.prompts.find_one({"id": prompt_id}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Prompt not found")
    # Increment view counter (fire and forget pattern) only for non-owners
    if not user or p.get("creator_id") != user["id"]:
        await db.prompts.update_one({"id": prompt_id}, {"$inc": {"views": 1}})
        p["views"] = (p.get("views") or 0) + 1
    # Locked state: hide full prompt_text if paid and not owned/purchased
    locked = False
    if (p.get("price_usd") or 0) > 0:
        owned = False
        if user:
            if p.get("creator_id") == user["id"]:
                owned = True
            else:
                purch = await db.purchases.find_one({"user_id": user["id"], "prompt_id": prompt_id, "status": "completed"})
                owned = purch is not None
        if not owned:
            locked = True
            p["prompt_text"] = (p.get("prompt_text") or "")[:120] + "\u2026"
    p["locked"] = locked
    p = await _enrich(p, user)
    # Track recently viewed for logged-in users
    if user and p.get("creator_id") != user["id"]:
        await db.recently_viewed.update_one(
            {"user_id": user["id"], "prompt_id": prompt_id},
            {"$set": {"user_id": user["id"], "prompt_id": prompt_id, "viewed_at": now_iso()}},
            upsert=True,
        )
    return p


@router.post("")
async def create_prompt(payload: PromptCreateIn, user: dict = Depends(get_current_user)):
    db = get_db()
    pid = str(uuid.uuid4())
    slug = _slugify(payload.title)
    doc = {
        "id": pid,
        "slug": slug,
        "creator_id": user["id"],
        "creator_username": user.get("username"),
        "creator_display_name": user.get("display_name"),
        "creator_avatar": user.get("avatar_url"),
        "status": "approved",  # Phase 4 will introduce moderation workflow; for MVP auto-approve
        "featured": False,
        "trending": False,
        "views": 0,
        "likes": 0,
        "saves": 0,
        "purchases": 0,
        "rating_avg": 0.0,
        "rating_count": 0,
        "created_at": now_iso(),
        "updated_at": now_iso(),
        **payload.model_dump(),
    }
    # Mark creator on user doc
    if not user.get("is_creator"):
        await db.users.update_one({"id": user["id"]}, {"$set": {"is_creator": True, "updated_at": now_iso()}})
    await db.prompts.insert_one(doc)
    doc.pop("_id", None)
    return doc


@router.put("/{prompt_id}")
async def update_prompt(prompt_id: str, payload: PromptUpdateIn, user: dict = Depends(get_current_user)):
    db = get_db()
    p = await db.prompts.find_one({"id": prompt_id})
    if not p:
        raise HTTPException(status_code=404, detail="Prompt not found")
    if p["creator_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not allowed")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    updates["updated_at"] = now_iso()
    await db.prompts.update_one({"id": prompt_id}, {"$set": updates})
    updated = await db.prompts.find_one({"id": prompt_id}, {"_id": 0})
    return updated


@router.delete("/{prompt_id}")
async def delete_prompt(prompt_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    p = await db.prompts.find_one({"id": prompt_id})
    if not p:
        raise HTTPException(status_code=404, detail="Prompt not found")
    if p["creator_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not allowed")
    await db.prompts.delete_one({"id": prompt_id})
    await db.likes.delete_many({"prompt_id": prompt_id})
    await db.saves.delete_many({"prompt_id": prompt_id})
    await db.recently_viewed.delete_many({"prompt_id": prompt_id})
    return {"ok": True}


@router.post("/{prompt_id}/like")
async def toggle_like(prompt_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    p = await db.prompts.find_one({"id": prompt_id})
    if not p:
        raise HTTPException(status_code=404, detail="Prompt not found")
    existing = await db.likes.find_one({"user_id": user["id"], "prompt_id": prompt_id})
    if existing:
        await db.likes.delete_one({"_id": existing["_id"]})
        await db.prompts.update_one({"id": prompt_id}, {"$inc": {"likes": -1}})
        return {"liked": False}
    await db.likes.insert_one({
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "prompt_id": prompt_id,
        "created_at": now_iso(),
    })
    await db.prompts.update_one({"id": prompt_id}, {"$inc": {"likes": 1}})
    return {"liked": True}


@router.post("/{prompt_id}/save")
async def toggle_save(prompt_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    p = await db.prompts.find_one({"id": prompt_id})
    if not p:
        raise HTTPException(status_code=404, detail="Prompt not found")
    existing = await db.saves.find_one({"user_id": user["id"], "prompt_id": prompt_id})
    if existing:
        await db.saves.delete_one({"_id": existing["_id"]})
        await db.prompts.update_one({"id": prompt_id}, {"$inc": {"saves": -1}})
        return {"saved": False}
    await db.saves.insert_one({
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "prompt_id": prompt_id,
        "created_at": now_iso(),
    })
    await db.prompts.update_one({"id": prompt_id}, {"$inc": {"saves": 1}})
    return {"saved": True}
