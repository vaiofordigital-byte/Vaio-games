"""
VAIO Prompts - POC Test Core
Validates the three integration risks before building the full marketplace:
  A) Gemini Nano Banana image generation via Emergent LLM key
  B) JWT (HS256) + bcrypt password hashing
  C) MongoDB CRUD with safe datetime serialization
"""
import asyncio
import base64
import os
import sys
import uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")

# ---- shared utilities ----
PASS = "\033[92mPASS\033[0m"
FAIL = "\033[91mFAIL\033[0m"
INFO = "\033[94mINFO\033[0m"

results = {}


def log(label, msg):
    print(f"[{label}] {msg}")


# =====================================================
# TEST A: Gemini Nano Banana image generation
# =====================================================
async def test_gemini_image_generation():
    label = "TEST_A_GEMINI_IMAGE"
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        api_key = os.getenv("EMERGENT_LLM_KEY")
        if not api_key:
            raise RuntimeError("EMERGENT_LLM_KEY missing in .env")

        log(INFO, f"{label} starting...")
        chat = LlmChat(
            api_key=api_key,
            session_id=f"poc-img-{uuid.uuid4()}",
            system_message="You are an AI image generator for a cyberpunk prompt marketplace.",
        )
        chat.with_model("gemini", "gemini-3.1-flash-image-preview").with_params(
            modalities=["image", "text"]
        )

        prompt_text = (
            "A photorealistic cyber phantom assassin, white silver hair, masked face, "
            "glowing purple energy armor, futuristic cyberpunk city at night, neon violet highlights, "
            "cinematic lighting, ultra realistic. 16:9 cinematic composition."
        )
        msg = UserMessage(text=prompt_text)

        text_resp, images = await chat.send_message_multimodal_response(msg)

        if not images:
            raise RuntimeError(f"No images returned. Text: {text_resp[:200] if text_resp else 'None'}")

        out_dir = ROOT / "tmp"
        out_dir.mkdir(exist_ok=True)
        first = images[0]
        image_bytes = base64.b64decode(first["data"])
        out_path = out_dir / "poc_preview.png"
        with open(out_path, "wb") as f:
            f.write(image_bytes)

        log(INFO, f"  mime_type={first.get('mime_type')} size={len(image_bytes)} bytes saved={out_path}")
        if len(image_bytes) < 1000:
            raise RuntimeError("Image bytes suspiciously small, likely an error response.")

        results[label] = PASS
        log(PASS, f"{label} -> generated image saved at {out_path}")
    except Exception as e:
        results[label] = f"{FAIL}: {e}"
        log(FAIL, f"{label} -> {e}")


# =====================================================
# TEST B: JWT + bcrypt
# =====================================================
def test_jwt_and_bcrypt():
    label = "TEST_B_AUTH"
    try:
        from passlib.context import CryptContext
        import jwt

        log(INFO, f"{label} starting...")
        pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
        raw_pw = "ChangeMe123!"
        hashed = pwd_ctx.hash(raw_pw)
        assert pwd_ctx.verify(raw_pw, hashed), "bcrypt verify failed"
        assert not pwd_ctx.verify("wrong-password", hashed), "bcrypt should reject wrong pw"
        log(INFO, "  bcrypt hash/verify OK")

        secret = os.getenv("JWT_SECRET", "test-secret")
        algo = os.getenv("JWT_ALGORITHM", "HS256")
        now = datetime.now(timezone.utc)
        payload = {
            "sub": str(uuid.uuid4()),
            "email": "admin@vaio.com",
            "role": "admin",
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=60)).timestamp()),
        }
        token = jwt.encode(payload, secret, algorithm=algo)
        decoded = jwt.decode(token, secret, algorithms=[algo])
        assert decoded["email"] == payload["email"], "jwt round-trip mismatch"
        log(INFO, f"  JWT round-trip OK len={len(token)}")

        # Expiry check
        expired_payload = dict(payload)
        expired_payload["exp"] = int((now - timedelta(minutes=1)).timestamp())
        expired_token = jwt.encode(expired_payload, secret, algorithm=algo)
        try:
            jwt.decode(expired_token, secret, algorithms=[algo])
            raise RuntimeError("Expired JWT should have raised")
        except jwt.ExpiredSignatureError:
            log(INFO, "  Expired JWT rejected OK")

        results[label] = PASS
        log(PASS, f"{label} -> bcrypt + JWT working")
    except Exception as e:
        results[label] = f"{FAIL}: {e}"
        log(FAIL, f"{label} -> {e}")


# =====================================================
# TEST C: MongoDB CRUD with safe datetime serialization
# =====================================================
async def test_mongo_crud():
    label = "TEST_C_MONGO_CRUD"
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        import json

        log(INFO, f"{label} starting...")
        mongo_url = os.environ["MONGO_URL"].strip('"')
        db_name = os.environ["DB_NAME"].strip('"')
        client = AsyncIOMotorClient(mongo_url)
        db = client[db_name]
        coll = db["poc_prompts"]

        await coll.delete_many({"_poc": True})

        doc = {
            "_poc": True,
            "id": str(uuid.uuid4()),
            "title": "Cyber Phantom Assassin",
            "tags": ["cyberpunk", "midjourney", "purple"],
            "price_usd": 4.99,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        await coll.insert_one(doc)
        fetched = await coll.find_one({"id": doc["id"]}, {"_id": 0})
        assert fetched is not None, "doc not fetched"
        # Serialize to JSON safely
        s = json.dumps(fetched, default=str)
        assert "Cyber Phantom" in s, "serialization missing content"
        log(INFO, f"  JSON serialized OK length={len(s)}")

        # Update
        await coll.update_one({"id": doc["id"]}, {"$set": {"price_usd": 9.99}})
        updated = await coll.find_one({"id": doc["id"]}, {"_id": 0})
        assert updated["price_usd"] == 9.99, "update failed"

        # Cleanup
        await coll.delete_many({"_poc": True})
        client.close()

        results[label] = PASS
        log(PASS, f"{label} -> Mongo CRUD with datetime ok")
    except Exception as e:
        results[label] = f"{FAIL}: {e}"
        log(FAIL, f"{label} -> {e}")


# =====================================================
# Runner
# =====================================================
async def main():
    log(INFO, "VAIO Prompts POC test_core starting")
    test_jwt_and_bcrypt()
    await test_mongo_crud()
    await test_gemini_image_generation()

    print("\n========== RESULTS ==========")
    for k, v in results.items():
        print(f"  {k}: {v}")
    print("=============================\n")
    failed = [k for k, v in results.items() if "FAIL" in v]
    if failed:
        print(f"FAILED tests: {failed}")
        sys.exit(1)
    print("All POC tests PASSED. Core integrations ready for marketplace build.")
    sys.exit(0)


if __name__ == "__main__":
    asyncio.run(main())
