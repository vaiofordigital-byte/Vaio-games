"""AI preview image generation via Emergent LLM key (Gemini Nano Banana)."""
import base64
import os
import uuid
from pathlib import Path
from typing import Optional

from emergentintegrations.llm.chat import LlmChat, UserMessage

UPLOAD_DIR = Path(__file__).parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


async def generate_preview_image(prompt_text: str) -> Optional[dict]:
    """Generate a preview image. Returns {url, mime_type, bytes} or None.

    The returned URL is a relative /api/uploads/<id>.png path served by FastAPI.
    """
    api_key = os.getenv("EMERGENT_LLM_KEY")
    if not api_key:
        raise RuntimeError("EMERGENT_LLM_KEY not configured")

    chat = LlmChat(
        api_key=api_key,
        session_id=f"vaio-preview-{uuid.uuid4()}",
        system_message=(
            "You are an AI image generator for the VAIO Prompts marketplace. "
            "Generate a single high-quality, cinematic preview image faithful to the user's prompt."
        ),
    )
    chat.with_model("gemini", "gemini-3.1-flash-image-preview").with_params(
        modalities=["image", "text"]
    )
    msg = UserMessage(text=prompt_text)
    _text, images = await chat.send_message_multimodal_response(msg)
    if not images:
        return None
    first = images[0]
    image_bytes = base64.b64decode(first["data"])
    ext = "png" if "png" in (first.get("mime_type") or "") else "jpg"
    file_id = f"{uuid.uuid4()}.{ext}"
    out_path = UPLOAD_DIR / file_id
    with open(out_path, "wb") as f:
        f.write(image_bytes)
    return {
        "url": f"/api/uploads/{file_id}",
        "mime_type": first.get("mime_type"),
        "size": len(image_bytes),
    }
