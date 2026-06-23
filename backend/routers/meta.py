"""Categories, AI models, tags, AI preview generation, newsletter."""
import uuid
from fastapi import APIRouter, Depends, HTTPException

from auth import get_current_user
from ai_service import generate_preview_image
from db import get_db, now_iso
from models import AiPreviewIn, NewsletterIn

router = APIRouter(tags=["meta"])


@router.get("/categories")
async def list_categories():
    db = get_db()
    items = await db.categories.find({}, {"_id": 0}).sort([("name", 1)]).to_list(100)
    # Attach counts
    for c in items:
        c["count"] = await db.prompts.count_documents({"category": c["slug"], "status": "approved"})
    return {"items": items}


@router.get("/ai-models")
async def list_models():
    db = get_db()
    items = await db.ai_models.find({}, {"_id": 0}).sort([("name", 1)]).to_list(50)
    for m in items:
        m["count"] = await db.prompts.count_documents({"model": m["slug"], "status": "approved"})
    return {"items": items}


@router.get("/tags/trending")
async def trending_tags(limit: int = 20):
    db = get_db()
    pipeline = [
        {"$match": {"status": "approved"}},
        {"$unwind": "$tags"},
        {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": limit},
    ]
    cur = db.prompts.aggregate(pipeline)
    items = [{"tag": d["_id"], "count": d["count"]} async for d in cur]
    return {"items": items}


@router.post("/ai/generate-preview")
async def ai_generate_preview(payload: AiPreviewIn, user: dict = Depends(get_current_user)):
    try:
        result = await generate_preview_image(payload.prompt)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI preview failed: {e}")
    if not result:
        raise HTTPException(status_code=502, detail="AI returned no image. Try a more visual prompt.")
    return result


@router.post("/newsletter/subscribe")
async def newsletter_subscribe(payload: NewsletterIn):
    db = get_db()
    email = payload.email.lower()
    existing = await db.newsletter.find_one({"email": email})
    if existing:
        return {"ok": True, "message": "You're already subscribed."}
    await db.newsletter.insert_one({
        "id": str(uuid.uuid4()),
        "email": email,
        "created_at": now_iso(),
    })
    return {"ok": True, "message": "Subscribed."}
