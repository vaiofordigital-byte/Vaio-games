"""Auth routes: register, login, me, change-password, google-oauth (stub when keys missing)."""
import os
import uuid
from fastapi import APIRouter, Depends, HTTPException

from auth import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
    hash_password,
    verify_password,
)
from db import get_db, now_iso
from models import ChangePasswordIn, LoginIn, RegisterIn, TokenOut

router = APIRouter(prefix="/auth", tags=["auth"])


def _public_user(u: dict) -> dict:
    u = {k: v for k, v in u.items() if k != "password_hash" and not k.startswith("_")}
    return u


@router.post("/register", response_model=TokenOut)
async def register(payload: RegisterIn):
    db = get_db()
    existing = await db.users.find_one({"email": payload.email.lower()})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    username = payload.username or payload.email.split("@")[0].lower()
    # ensure unique username
    base_username = username
    i = 1
    while await db.users.find_one({"username": username}):
        i += 1
        username = f"{base_username}{i}"
    user_id = str(uuid.uuid4())
    doc = {
        "id": user_id,
        "email": payload.email.lower(),
        "username": username,
        "display_name": payload.display_name,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "avatar_url": None,
        "bio": None,
        "credits": 25,  # welcome credits
        "plan": "free",
        "is_creator": False,
        "creator_verified": False,
        "must_change_password": False,
        "suspended": False,
        "provider": "email",
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    await db.users.insert_one(doc)
    user_pub = _public_user(doc)
    return TokenOut(
        access_token=create_access_token(user_id, doc["email"], doc["role"]),
        refresh_token=create_refresh_token(user_id, doc["email"]),
        user=user_pub,
    )


@router.post("/login", response_model=TokenOut)
async def login(payload: LoginIn):
    db = get_db()
    user = await db.users.find_one({"email": payload.email.lower()})
    if not user or not user.get("password_hash") or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user.get("suspended"):
        raise HTTPException(status_code=403, detail="Account suspended")
    return TokenOut(
        access_token=create_access_token(user["id"], user["email"], user.get("role", "user")),
        refresh_token=create_refresh_token(user["id"], user["email"]),
        user=_public_user(user),
    )


@router.get("/me")
async def me(user: dict = Depends(get_current_user)):
    return {"user": _public_user(user)}


@router.post("/change-password")
async def change_password(payload: ChangePasswordIn, user: dict = Depends(get_current_user)):
    db = get_db()
    full = await db.users.find_one({"id": user["id"]})
    if not full or not verify_password(payload.current_password, full["password_hash"]):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {
            "password_hash": hash_password(payload.new_password),
            "must_change_password": False,
            "updated_at": now_iso(),
        }},
    )
    return {"ok": True, "message": "Password updated"}


@router.post("/refresh")
async def refresh_token(refresh_token: str):
    try:
        payload = decode_token(refresh_token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")
    db = get_db()
    user = await db.users.find_one({"id": payload.get("sub")})
    if not user or user.get("suspended"):
        raise HTTPException(status_code=401, detail="User unavailable")
    return {
        "access_token": create_access_token(user["id"], user["email"], user.get("role", "user")),
        "refresh_token": create_refresh_token(user["id"], user["email"]),
        "token_type": "bearer",
    }


@router.post("/google")
async def google_login(code: str | None = None, id_token: str | None = None):
    """Google OAuth: NOT FUNCTIONAL until GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET are configured.

    When configured, this endpoint should exchange the code for tokens, verify id_token, and
    upsert the user. For now, it returns a 503 with clear setup instructions.
    """
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET")
    if not client_id or not client_secret:
        raise HTTPException(
            status_code=503,
            detail=(
                "Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET "
                "in /app/backend/.env. See README -> 'Google OAuth Setup'."
            ),
        )
    # Real exchange would happen here. Placeholder to be expanded once keys are provided.
    raise HTTPException(status_code=501, detail="Google OAuth code-exchange not yet implemented (awaiting live keys).")
