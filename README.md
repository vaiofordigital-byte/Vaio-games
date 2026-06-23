# VAIO Prompts — Premium AI Prompt Marketplace

A commercial SaaS marketplace for buying, selling, and discovering high-quality AI prompts for Midjourney, ChatGPT, Flux, Leonardo, Gemini, and more.

**Stack:** React (CRA + craco + Tailwind + shadcn/ui) · FastAPI · MongoDB · Emergent LLM (Gemini Nano Banana) · Stripe + PayPal (Phase 3)

**Visual:** Premium cyberpunk · dark mode · purple neon glow · cyan accents · glassmorphism · AAA gaming marketplace.

---

## Live preview

The hosted preview URL provided with this build:

```
https://neon-violet-knight.preview.emergentagent.com
```

---

## Build status — phased delivery

| Phase | Scope | Status |
|---|---|---|
| **1** | POC (auth + Mongo + Gemini Nano Banana image gen) | ✅ Done |
| **2** | Core marketplace (browse, search, filters, prompt detail, submit + AI preview, auth, user/creator dashboards, saved/liked/recent, public profile, settings, pricing page, categories) | ✅ Done & tested (backend 43/43, frontend 95%+) |
| **3** | Stripe test mode + PayPal sandbox checkout, credits purchase, plan upgrade, prompt unlock, creator earnings ledger, bundles | 🔜 Next |
| **4** | Admin panel, moderation queue, reviews & ratings, reports, analytics dashboards | 🔜 |
| **5** | Blog, newsletter delivery (SendGrid), affiliate/referral, SEO (sitemap, OG, robots), full Hostinger VPS deployment guide & Dockerfiles | 🔜 |

Each phase ends in an end-to-end test pass before moving forward.

---

## Default accounts (seeded automatically)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@vaio.com` | `ChangeMe123!` |
| Sample Creator (Phantom) | `phantom@vaio.com` | `Phantom123!` |

> ⚠️ **Change the admin password immediately after deployment.** A banner on `/settings` reminds the admin to do so.

---

## Local development

### 1. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env       # then edit values
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

MongoDB must be reachable at `MONGO_URL`. On first start the API seeds:
- 10 categories, 10 AI models
- Default admin
- Sample creator `phantom` + 12 demo prompts (so the marketplace is never empty)

### 2. Frontend

```bash
cd frontend
yarn install
cp .env.example .env       # set REACT_APP_BACKEND_URL
yarn start                 # http://localhost:3000
```

---

## Environment variables

See [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example) for the **complete documented set**. Highlights:

### Backend

| Var | Purpose |
|---|---|
| `MONGO_URL` | MongoDB connection string |
| `DB_NAME` | Database name (e.g. `vaio_prompts`) |
| `JWT_SECRET` | Random 64+ char secret. **Must change in production.** |
| `EMERGENT_LLM_KEY` | Universal Emergent key for Gemini Nano Banana image gen |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth (optional — button shows setup notice until set) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*` | Phase 3 |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` | Phase 3 (sandbox/live) |
| `CREATOR_COMMISSION_PCT` | Platform commission (default 20) |
| `CORS_ORIGINS` | Comma-separated list. In prod, set to your real domain(s) |

### Frontend

| Var | Purpose |
|---|---|
| `REACT_APP_BACKEND_URL` | The public URL of your FastAPI backend (no trailing slash). Frontend prepends `/api`. |

---

## Architecture

```
┌──────────────┐       ┌──────────────┐       ┌─────────────┐
│   React UI   │◀────▶│  FastAPI API  │◀────▶│   MongoDB   │
│  (port 3000) │       │  (port 8001) │       │             │
└──────────────┘       └───────┬──────┘       └─────────────┘
                               │
                               ▼
                  ┌─────────────────────────┐
                  │  Emergent LLM (Gemini   │
                  │  Nano Banana)           │
                  └─────────────────────────┘
                               │
                               ▼
                  ┌─────────────────────────┐
                  │  Stripe + PayPal (P3)   │
                  └─────────────────────────┘
```

**API prefix:** all routes are mounted under `/api`. Kubernetes/Nginx ingress routes `/api/*` → backend, everything else → frontend.

**Generated images:** AI preview PNGs are saved under `backend/uploads/` and served at `/api/uploads/<file_id>`. In production you can swap this for S3/Cloudflare R2 (see [`backend/ai_service.py`](backend/ai_service.py)).

---

## Key features delivered (Phase 1 & 2)

- ✅ JWT auth (HS256), bcrypt hashed passwords, refresh tokens
- ✅ Email/password register + login + change password
- ✅ Google OAuth scaffold (returns 503 with clear setup notice until keys configured)
- ✅ Browse 12 seeded prompts across image, text, video, audio
- ✅ Full-text + regex search across title/description/tags
- ✅ Filter sidebar: category, AI model, price range, sort (trending/new/popular/top-rated/price)
- ✅ Trending, Featured, New, Best-Selling carousels on home
- ✅ Prompt detail with locked/unlocked overlay (paid prompts hide full text)
- ✅ Like, Save, Recently Viewed (all persisted per user)
- ✅ Copy-to-clipboard for free prompts
- ✅ Submit form with **AI preview generation** via Gemini Nano Banana
- ✅ Creator Studio: stats cards, 14-day chart, prompts table with delete
- ✅ User Dashboard: stats, recent, saved
- ✅ Public creator profile `/u/:username`
- ✅ Settings: profile, avatar, bio, password change
- ✅ Pricing page (Free / Pro / Premium)
- ✅ Newsletter subscribe (saves emails to DB; SendGrid delivery in Phase 5)
- ✅ Cyberpunk premium UI with glassmorphism, neon glow, smooth animations, mobile-first responsive

---

## API surface (Phase 2)

| Group | Endpoint |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/change-password`, `POST /api/auth/refresh`, `POST /api/auth/google` (stub) |
| Prompts | `GET /api/prompts` (filters), `GET /api/prompts/{trending,featured,new,best-selling}`, `GET /api/prompts/{id}`, `POST /api/prompts`, `PUT /api/prompts/{id}`, `DELETE /api/prompts/{id}`, `POST /api/prompts/{id}/like`, `POST /api/prompts/{id}/save` |
| Me | `GET /api/me/{saved,liked,recent,submissions,stats}` |
| Users | `GET /api/users/{username}`, `GET /api/users/{username}/prompts`, `PUT /api/users/me` |
| Meta | `GET /api/categories`, `GET /api/ai-models`, `GET /api/tags/trending` |
| AI | `POST /api/ai/generate-preview` |
| Misc | `GET /api/health`, `GET /api/uploads/{file_id}`, `POST /api/newsletter/subscribe` |

Full OpenAPI docs at: `GET /docs`.

---

## Deploying to Hostinger

### ❗ Important — choose the right plan

This is a **stateful, server-rendered SaaS** with a Python/Node runtime and a database. Hostinger **shared Business Hosting will NOT run it** (no Python/Node, no Mongo, no long-running processes). You need:

| Hostinger plan | Works? | Notes |
|---|---|---|
| Web Hosting / Business Shared | ❌ No | PHP-only, no Python/Node/Mongo |
| **VPS (KVM 2 / KVM 4 / Cloud)** | ✅ **Yes — recommended** | Full root access, you install Mongo/Python/Node |
| Cloud Hosting (managed) | ⚠️ Partial | Same PHP/MySQL stack — not suitable |

**Recommended: Hostinger VPS (KVM 2 minimum, KVM 4 for production).**

### Hostinger VPS deployment outline (full guide in Phase 5)

1. **Provision VPS** (Ubuntu 22.04 LTS, 2 vCPU / 4GB RAM minimum).
2. **Install** MongoDB 7, Python 3.11, Node 20, Nginx, Certbot, supervisor.
3. **Clone repo** to `/opt/vaio-prompts`.
4. **Backend**
   - `python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt`
   - Configure `/opt/vaio-prompts/backend/.env` with production values (strong `JWT_SECRET`!).
   - Create a systemd or supervisor unit: `uvicorn server:app --host 127.0.0.1 --port 8001 --workers 4`.
5. **Frontend**
   - `yarn install && yarn build` → static files in `frontend/build/`.
   - Set `REACT_APP_BACKEND_URL=https://yourdomain.com` before `yarn build`.
6. **Nginx** as reverse proxy:
   ```nginx
   server {
     listen 443 ssl http2;
     server_name prompts.yourdomain.com;
     ssl_certificate /etc/letsencrypt/live/prompts.yourdomain.com/fullchain.pem;
     ssl_certificate_key /etc/letsencrypt/live/prompts.yourdomain.com/privkey.pem;

     # API → FastAPI
     location /api/ {
       proxy_pass http://127.0.0.1:8001;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
       client_max_body_size 25M;
     }

     # Frontend (static build)
     root /opt/vaio-prompts/frontend/build;
     index index.html;
     location / { try_files $uri /index.html; }
   }
   ```
7. **TLS** with Certbot: `certbot --nginx -d prompts.yourdomain.com`.
8. **First boot** — open the site, log in as `admin@vaio.com` / `ChangeMe123!`, **change the password immediately**, and then begin populating the marketplace.

### Production hardening checklist
- [ ] Change `JWT_SECRET` to a real 64+ char random string
- [ ] Change admin password
- [ ] Set tight `CORS_ORIGINS` (no `*` in prod)
- [ ] Use a dedicated Mongo user with limited permissions
- [ ] Enable Mongo authentication and TLS
- [ ] Set up daily Mongo backups (mongodump cron)
- [ ] Configure SendGrid for newsletter delivery
- [ ] Add Stripe + PayPal live keys (after Phase 3)
- [ ] Configure log rotation for FastAPI/Nginx

---

## Repo layout

```
/app
├── backend/
│   ├── server.py                # FastAPI entry, indexes, seed
│   ├── auth.py                  # JWT + bcrypt + FastAPI deps
│   ├── db.py                    # Motor client + seed
│   ├── ai_service.py            # Gemini Nano Banana image gen
│   ├── models.py                # Pydantic schemas
│   ├── routers/
│   │   ├── auth_routes.py
│   │   ├── prompts.py
│   │   ├── users.py
│   │   ├── me.py
│   │   └── meta.py
│   ├── test_core.py             # POC test (all 3 integrations)
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── public/index.html        # fonts, meta
    ├── src/
    │   ├── App.js               # router
    │   ├── index.css            # theme + utilities
    │   ├── lib/                 # api client, auth context, formatters
    │   ├── components/vaio/     # NavBar, Footer, PromptCard, FilterSidebar, NeonButton, ModelBadge, GlassPanel, Loaders
    │   ├── components/ui/       # shadcn/ui (preinstalled)
    │   └── pages/               # Home, Marketplace, PromptDetail, Submit, Login, Register, Dashboard, CreatorDashboard, Saved, Liked, Recent, Profile, Settings, Pricing, CategoryPage, NotFound
    ├── tailwind.config.js
    ├── craco.config.js          # compat shim for WDS v5
    └── package.json
```

---

## License

This codebase is delivered as-is for the customer. Replace this section with your preferred license before public release.
