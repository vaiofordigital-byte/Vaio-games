"""MongoDB client + lifecycle + seed defaults (admin, categories, AI models, sample prompts)."""
import os
import uuid
from datetime import datetime, timezone
from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


def init_db():
    global _client, _db
    mongo_url = os.environ["MONGO_URL"].strip('"')
    db_name = os.environ["DB_NAME"].strip('"')
    _client = AsyncIOMotorClient(mongo_url)
    _db = _client[db_name]
    return _db


def get_db() -> AsyncIOMotorDatabase:
    if _db is None:
        return init_db()
    return _db


def close_db():
    global _client
    if _client is not None:
        _client.close()
        _client = None


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


DEFAULT_CATEGORIES = [
    {"slug": "cyberpunk", "name": "Cyberpunk", "icon": "Zap", "description": "Neon-drenched futuristic worlds and characters."},
    {"slug": "portrait", "name": "Portrait", "icon": "User", "description": "Stunning character portraits and headshots."},
    {"slug": "landscape", "name": "Landscape", "icon": "Mountain", "description": "Sweeping vistas and breathtaking scenery."},
    {"slug": "fantasy", "name": "Fantasy", "icon": "Wand2", "description": "Mythical creatures, magic, and epic worlds."},
    {"slug": "sci-fi", "name": "Sci-Fi", "icon": "Rocket", "description": "Spaceships, aliens, and futuristic tech."},
    {"slug": "anime", "name": "Anime", "icon": "Sparkles", "description": "Manga and anime-inspired creations."},
    {"slug": "photoreal", "name": "Photorealistic", "icon": "Camera", "description": "Ultra-realistic photography-grade renders."},
    {"slug": "logos", "name": "Logos & Branding", "icon": "Shapes", "description": "Logo concepts, brand marks, and identity."},
    {"slug": "marketing", "name": "Marketing", "icon": "TrendingUp", "description": "Ad copy, landing pages, and growth prompts."},
    {"slug": "writing", "name": "Writing", "icon": "PenLine", "description": "Story, blog, and creative writing prompts."},
]

DEFAULT_AI_MODELS = [
    {"slug": "midjourney", "name": "Midjourney", "type": "image", "color": "#A855F7"},
    {"slug": "chatgpt", "name": "ChatGPT", "type": "text", "color": "#10B981"},
    {"slug": "flux", "name": "Flux", "type": "image", "color": "#22D3EE"},
    {"slug": "leonardo", "name": "Leonardo AI", "type": "image", "color": "#F59E0B"},
    {"slug": "gemini", "name": "Gemini", "type": "multi", "color": "#3B82F6"},
    {"slug": "dalle", "name": "DALL-E 3", "type": "image", "color": "#EC4899"},
    {"slug": "sd", "name": "Stable Diffusion", "type": "image", "color": "#8B5CF6"},
    {"slug": "claude", "name": "Claude", "type": "text", "color": "#FB923C"},
    {"slug": "suno", "name": "Suno", "type": "audio", "color": "#06B6D4"},
    {"slug": "runway", "name": "Runway", "type": "video", "color": "#F472B6"},
]

DEFAULT_STYLES = [
    "cinematic", "photoreal", "anime", "cartoon", "3d-render", "oil-painting",
    "watercolor", "concept-art", "cyberpunk", "vaporwave", "minimalist", "isometric",
]


async def ensure_indexes(db: AsyncIOMotorDatabase):
    await db.users.create_index("email", unique=True)
    await db.users.create_index("username", unique=True, sparse=True)
    await db.prompts.create_index("id", unique=True)
    await db.prompts.create_index("slug")
    await db.prompts.create_index([("title", "text"), ("description", "text"), ("prompt_text", "text"), ("tags", "text")])
    await db.prompts.create_index("category")
    await db.prompts.create_index("model")
    await db.prompts.create_index("creator_id")
    await db.prompts.create_index("status")
    await db.prompts.create_index([("created_at", -1)])
    await db.prompts.create_index([("likes", -1)])
    await db.prompts.create_index([("views", -1)])
    await db.likes.create_index([("user_id", 1), ("prompt_id", 1)], unique=True)
    await db.saves.create_index([("user_id", 1), ("prompt_id", 1)], unique=True)
    await db.recently_viewed.create_index([("user_id", 1), ("prompt_id", 1)], unique=True)
    await db.categories.create_index("slug", unique=True)
    await db.ai_models.create_index("slug", unique=True)


async def seed_defaults(db: AsyncIOMotorDatabase):
    # Seed categories
    for c in DEFAULT_CATEGORIES:
        await db.categories.update_one(
            {"slug": c["slug"]},
            {"$setOnInsert": {**c, "id": str(uuid.uuid4()), "created_at": now_iso()}},
            upsert=True,
        )
    # Seed AI models
    for m in DEFAULT_AI_MODELS:
        await db.ai_models.update_one(
            {"slug": m["slug"]},
            {"$setOnInsert": {**m, "id": str(uuid.uuid4()), "created_at": now_iso()}},
            upsert=True,
        )
    # Seed admin user
    from auth import hash_password  # avoid circular at module import time
    admin_email = "admin@vaio.com"
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        admin_id = str(uuid.uuid4())
        await db.users.insert_one({
            "id": admin_id,
            "email": admin_email,
            "username": "vaio_admin",
            "display_name": "VAIO Admin",
            "password_hash": hash_password("ChangeMe123!"),
            "role": "admin",
            "avatar_url": None,
            "bio": "Platform administrator.",
            "credits": 1000,
            "plan": "premium",
            "must_change_password": True,
            "suspended": False,
            "provider": "email",
            "created_at": now_iso(),
            "updated_at": now_iso(),
        })
    # Seed sample creator + sample prompts for empty-state delight
    sample_email = "phantom@vaio.com"
    sample = await db.users.find_one({"email": sample_email})
    if not sample:
        sample_id = str(uuid.uuid4())
        await db.users.insert_one({
            "id": sample_id,
            "email": sample_email,
            "username": "phantom",
            "display_name": "Phantom",
            "password_hash": hash_password("Phantom123!"),
            "role": "user",
            "avatar_url": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
            "bio": "Cyberpunk prompt artist. Crafting neon dreams.",
            "credits": 250,
            "plan": "pro",
            "must_change_password": False,
            "suspended": False,
            "provider": "email",
            "is_creator": True,
            "creator_verified": True,
            "created_at": now_iso(),
            "updated_at": now_iso(),
        })
        sample_prompts = [
            {
                "title": "Cyber Phantom Assassin (Cinematic Splash)",
                "description": "A photorealistic cyber phantom assassin, white silver hair, masked face, glowing purple energy armor — AAA cinematic art ready for Midjourney.",
                "prompt_text": "A photorealistic cyber phantom assassin, white silver hair, masked face, glowing purple energy armor, black exosuit with neon violet highlights, standing in a futuristic cyberpunk city at night. Towering holographic skyscrapers, purple electric cloak, energy-infused shoulder armor, floating particles, purple lightning effects, volumetric fog, giant moon in the background, dark sci-fi atmosphere, cinematic reflections and dramatic lighting --ar 16:9 --v 6.0",
                "category": "cyberpunk",
                "model": "midjourney",
                "style_tags": ["cinematic", "cyberpunk", "photoreal"],
                "tags": ["phantom", "assassin", "neon", "violet", "AAA"],
                "price_usd": 0.0,
                "preview_image_url": "https://images.pexels.com/photos/31971471/pexels-photo-31971471.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
            },
            {
                "title": "Neon Tokyo Skyline at 3AM",
                "description": "Hyperreal Tokyo nightscape with rain-slicked streets and glowing kanji signage.",
                "prompt_text": "A photorealistic neon Tokyo skyline at 3AM, rain-slicked streets, glowing kanji signage, cyberpunk atmosphere, reflective puddles, cinematic depth of field, shot on ARRI Alexa, ultra-detailed --ar 16:9",
                "category": "cyberpunk",
                "model": "flux",
                "style_tags": ["cinematic", "photoreal"],
                "tags": ["tokyo", "night", "rain", "neon"],
                "price_usd": 2.99,
                "preview_image_url": "https://images.unsplash.com/photo-1600998837340-4887228e311f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Holographic Samurai Portrait",
                "description": "Cyber-samurai with holographic katana and neon armor. Studio lighting.",
                "prompt_text": "A cyber-samurai with holographic katana, neon armor, glowing purple visor, studio lighting, ultra realistic textures, cinematic composition, dark background with violet rim light, 8k --ar 3:4",
                "category": "portrait",
                "model": "midjourney",
                "style_tags": ["cinematic", "concept-art"],
                "tags": ["samurai", "hologram", "portrait"],
                "price_usd": 4.99,
                "preview_image_url": "https://images.unsplash.com/photo-1537135201917-2d9f9bbe00b5?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "SaaS Landing Page Copy (Conversion-Optimized)",
                "description": "ChatGPT prompt that outputs hero copy, social proof, features, and CTA optimized for SaaS conversion.",
                "prompt_text": "You are a senior SaaS copywriter. Generate landing page copy for [PRODUCT NAME] targeting [AUDIENCE]. Output: 1) 1 hero headline (max 8 words) + sub (max 18 words). 2) 3 social-proof one-liners. 3) 6 feature bullets with benefit-first phrasing. 4) Pricing teaser. 5) Final CTA section. Tone: confident, premium, futuristic.",
                "category": "marketing",
                "model": "chatgpt",
                "style_tags": ["minimalist"],
                "tags": ["saas", "copywriting", "landing"],
                "price_usd": 1.99,
                "preview_image_url": "https://images.unsplash.com/photo-1556761175-b413da4baf72?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Vaporwave Sunset Beach",
                "description": "Retro vaporwave sunset with palm silhouettes and grid horizon.",
                "prompt_text": "A vaporwave sunset beach, palm silhouettes, neon pink and cyan grid horizon, chrome statue, retro 80s aesthetic, gradient sky, glossy water reflections, dreamy --ar 16:9 --v 6.0",
                "category": "landscape",
                "model": "leonardo",
                "style_tags": ["vaporwave", "3d-render"],
                "tags": ["vaporwave", "sunset", "80s"],
                "price_usd": 0.99,
                "preview_image_url": "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Mecha Pilot Cockpit Concept Art",
                "description": "Cinematic cockpit interior with a mech pilot during launch sequence.",
                "prompt_text": "Cinematic mech pilot cockpit interior during launch sequence, glowing holographic HUDs, female pilot with helmet, sparks flying, dramatic backlighting, concept art style by Syd Mead, ultra detailed --ar 21:9",
                "category": "sci-fi",
                "model": "midjourney",
                "style_tags": ["concept-art", "cinematic"],
                "tags": ["mecha", "cockpit", "sci-fi"],
                "price_usd": 3.49,
                "preview_image_url": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Anime Hero Splash Art",
                "description": "Dynamic anime hero pose with energy aura. Perfect for character intros.",
                "prompt_text": "Dynamic anime hero splash art, energy aura, motion lines, cel-shaded, vibrant violet and cyan palette, dramatic composition, cinematic --ar 16:9",
                "category": "anime",
                "model": "sd",
                "style_tags": ["anime", "cartoon"],
                "tags": ["anime", "hero", "splash"],
                "price_usd": 1.49,
                "preview_image_url": "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Photoreal Dragon in Snowy Mountains",
                "description": "Massive photoreal dragon perched on a snowy mountain peak. Epic fantasy.",
                "prompt_text": "A massive photoreal dragon perched on a snowy mountain peak at dawn, breath visible in the cold air, dramatic side lighting, hyper-detailed scales, sweeping vista below, cinematic --ar 16:9 --v 6.0",
                "category": "fantasy",
                "model": "midjourney",
                "style_tags": ["photoreal", "cinematic"],
                "tags": ["dragon", "fantasy", "epic"],
                "price_usd": 5.99,
                "preview_image_url": "https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Premium Tech Startup Logo Pack",
                "description": "Minimalist mark concepts for tech startups in cyan/violet palette.",
                "prompt_text": "Minimalist logo concept for a futuristic tech startup named [BRAND], geometric mark + wordmark, cyan and violet accents, premium SaaS feel, vector-clean, white background variants, dark background variants --ar 1:1",
                "category": "logos",
                "model": "dalle",
                "style_tags": ["minimalist"],
                "tags": ["logo", "branding", "startup"],
                "price_usd": 6.99,
                "preview_image_url": "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Short Story Generator: Cyberpunk Heist",
                "description": "ChatGPT prompt that crafts a 5-act cyberpunk heist short story.",
                "prompt_text": "You are an award-winning sci-fi author. Write a 5-act short story (~1500 words) of a cyberpunk heist set in [CITY] in [YEAR]. Protagonist: [NAME], a [ROLE]. Constraints: noir tone, sensory-rich, ends with a twist. Format: act headers + prose.",
                "category": "writing",
                "model": "chatgpt",
                "style_tags": ["cyberpunk"],
                "tags": ["story", "heist", "cyberpunk"],
                "price_usd": 2.49,
                "preview_image_url": "https://images.unsplash.com/photo-1455390582262-044cdead277a?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Isometric Neon City Block",
                "description": "Isometric pixel-perfect neon city block at night with tiny characters.",
                "prompt_text": "Isometric neon city block at night, tiny stylized characters, glowing storefronts, light rain, cinematic ambient occlusion, vivid violet/cyan palette, ultra clean render --ar 1:1",
                "category": "sci-fi",
                "model": "flux",
                "style_tags": ["isometric", "3d-render"],
                "tags": ["isometric", "city", "neon"],
                "price_usd": 1.99,
                "preview_image_url": "https://images.unsplash.com/photo-1542751371-adc38448a05e?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            },
            {
                "title": "Cinematic Phantom Mask Close-up",
                "description": "Macro close-up of the phantom assassin's mask with violet light play.",
                "prompt_text": "Macro close-up of a cyber phantom assassin's mask, violet light play on reflective surface, micro-detail textures, shallow DOF, cinematic, shot on ARRI Alexa 65, 8k --ar 4:5",
                "category": "portrait",
                "model": "midjourney",
                "style_tags": ["photoreal", "cinematic"],
                "tags": ["phantom", "mask", "macro"],
                "price_usd": 2.99,
                "preview_image_url": "https://images.pexels.com/photos/18076559/pexels-photo-18076559.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
            },
        ]
        for sp in sample_prompts:
            pid = str(uuid.uuid4())
            slug = sp["title"].lower().replace(" ", "-").replace("(", "").replace(")", "").replace(",", "").replace("/", "-")[:80]
            await db.prompts.insert_one({
                "id": pid,
                "slug": slug,
                "creator_id": sample_id,
                "creator_username": "phantom",
                "creator_display_name": "Phantom",
                "creator_avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
                "status": "approved",
                "featured": True,
                "trending": True,
                "views": 0,
                "likes": 0,
                "saves": 0,
                "purchases": 0,
                "rating_avg": 0.0,
                "rating_count": 0,
                "created_at": now_iso(),
                "updated_at": now_iso(),
                **sp,
            })
