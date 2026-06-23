"""Current-user-scoped collections: saved, liked, recently viewed, my submissions, dashboard stats."""
from fastapi import APIRouter, Depends, Query

from auth import get_current_user
from db import get_db

router = APIRouter(prefix="/me", tags=["me"])


async def _hydrate(prompt_ids: list, db) -> list:
    if not prompt_ids:
        return []
    docs = await db.prompts.find({"id": {"$in": prompt_ids}}, {"_id": 0, "prompt_text": 0}).to_list(len(prompt_ids))
    # Preserve order
    order_map = {pid: idx for idx, pid in enumerate(prompt_ids)}
    docs.sort(key=lambda d: order_map.get(d["id"], 999))
    return docs


@router.get("/saved")
async def my_saved(user: dict = Depends(get_current_user), limit: int = Query(60, ge=1, le=120)):
    db = get_db()
    cur = db.saves.find({"user_id": user["id"]}).sort([("created_at", -1)]).limit(limit)
    rows = await cur.to_list(limit)
    items = await _hydrate([r["prompt_id"] for r in rows], db)
    for i in items:
        i["is_saved"] = True
    return {"items": items}


@router.get("/liked")
async def my_liked(user: dict = Depends(get_current_user), limit: int = Query(60, ge=1, le=120)):
    db = get_db()
    cur = db.likes.find({"user_id": user["id"]}).sort([("created_at", -1)]).limit(limit)
    rows = await cur.to_list(limit)
    items = await _hydrate([r["prompt_id"] for r in rows], db)
    for i in items:
        i["is_liked"] = True
    return {"items": items}


@router.get("/recent")
async def my_recent(user: dict = Depends(get_current_user), limit: int = Query(20, ge=1, le=60)):
    db = get_db()
    cur = db.recently_viewed.find({"user_id": user["id"]}).sort([("viewed_at", -1)]).limit(limit)
    rows = await cur.to_list(limit)
    items = await _hydrate([r["prompt_id"] for r in rows], db)
    return {"items": items}


@router.get("/submissions")
async def my_submissions(user: dict = Depends(get_current_user)):
    db = get_db()
    items = await db.prompts.find({"creator_id": user["id"]}, {"_id": 0}).sort([("created_at", -1)]).to_list(200)
    return {"items": items}


@router.get("/stats")
async def my_stats(user: dict = Depends(get_current_user)):
    db = get_db()
    saved_count = await db.saves.count_documents({"user_id": user["id"]})
    liked_count = await db.likes.count_documents({"user_id": user["id"]})
    submissions = await db.prompts.count_documents({"creator_id": user["id"]})
    total_views = 0
    total_likes_received = 0
    total_saves_received = 0
    cur = db.prompts.find({"creator_id": user["id"]}, {"views": 1, "likes": 1, "saves": 1})
    async for p in cur:
        total_views += p.get("views", 0)
        total_likes_received += p.get("likes", 0)
        total_saves_received += p.get("saves", 0)
    return {
        "saved_count": saved_count,
        "liked_count": liked_count,
        "submissions_count": submissions,
        "total_views": total_views,
        "total_likes_received": total_likes_received,
        "total_saves_received": total_saves_received,
        "credits": user.get("credits", 0),
        "plan": user.get("plan", "free"),
    }
