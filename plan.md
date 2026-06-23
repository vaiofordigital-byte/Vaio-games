# VAIO Prompts — plan.md

## 1) Objectives
- Ship a commercial-grade Prompt Marketplace SaaS (FastAPI + React + MongoDB) with premium cyberpunk UI.
- Validate the *core risk* early with an isolated POC: (1) Gemini Nano Banana image generation via Emergent LLM key, (2) JWT auth + bcrypt hashing, (3) MongoDB CRUD + safe datetime serialization.
- Build an MVP that is **usable end-to-end** in Phase 2 (discover → view → save/like → submit prompt w/ preview → creator dashboard basics).
- Expand into monetization (Stripe/PayPal), admin/analytics, and content/SEO/affiliate with production-ready structure and deployment docs for Hostinger VPS.

## 2) Implementation Steps

### Phase 1 — Core POC (Isolation, must pass before main build)
**Goal:** Prove integrations that can break the app.

1) Web research (best practices)
- FastAPI JWT + refresh token pattern, password hashing (bcrypt/passlib).
- MongoDB datetime handling (BSON, Pydantic json encoders).
- Gemini image generation response formats via Emergent LLM wrappers.

2) Build `test_core.py` (single script, no web app)
- Test A: Call Emergent LLM (Gemini Nano Banana) to generate an image from a sample prompt; save to `./tmp/preview.png` (or base64 decode).
- Test B: Create user password hash (bcrypt) + verify; then mint JWT and validate decode/expiry.
- Test C: Connect to MongoDB, insert a doc with datetimes, read back, serialize to JSON safely.

3) Fix-until-works criteria
- Script exits 0 with clear PASS output for A/B/C.
- Document any required env vars in `.env.example`.

**User stories (Phase 1)**
1. As a developer, I want a single script that proves the AI image preview pipeline works so I can trust prompt previews.
2. As a developer, I want JWT + bcrypt verified in isolation so auth issues don’t block the marketplace.
3. As a developer, I want MongoDB datetime serialization proven so API responses don’t crash.
4. As a developer, I want env-var-driven config so deployment is portable.
5. As a developer, I want repeatable POC runs to quickly debug integration failures.

---

### Phase 2 — V1 App Development (MVP marketplace, delay payments/admin/blog)
**Goal:** Working marketplace MVP with real DB models + API + UI, including AI preview generation.

1) Repo structure
- `/backend` FastAPI app (routers, services, models/schemas, auth, config).
- `/frontend` React (Vite) app (routes, components, API client, theme).
- Shared docs: `README.md`, `deploy/hostinger-vps.md` (stub initially, expanded later).

2) Backend (FastAPI)
- Core modules:
  - Auth: email/password JWT (access+refresh), password reset tokens (v1 minimal), Google OAuth via Emergent managed flow.
  - Users: profile, creator profile fields, avatar upload/url.
  - Prompts: CRUD (creator-owned), status workflow (`draft/pending/approved/rejected`), price fields, model/style fields, tags/categories.
  - Discovery: full-text search (Mongo text index), filters, sorting, pagination.
  - Engagement: likes/favorites, saved prompts, recently viewed.
  - Media: image upload (S3-ready abstraction; v1 store locally or Mongo GridFS) + URL option.
  - AI Preview: endpoint to generate preview image using Emergent LLM key; store generated image URL/path.
- Seed admin user: `admin@vaio.com` / `ChangeMe123!` with forced-change flag.

3) Frontend (React)
- Cyberpunk premium UI system:
  - Dark default, purple neon glow + cyan accents, glassmorphism cards, smooth transitions.
  - Pages:
    - Auth: login/register, Google sign-in.
    - Marketplace: browse + search + filters + sort; prompt detail page.
    - Save/like: saved prompts page.
    - Submit prompt: form w/ tags/categories + image upload/url + AI-generate preview.
    - Creator dashboard (v1): list prompts + status + basic stats (views/likes).
    - Profile pages (user + creator).
- UX essentials: skeleton loaders, empty states, error toasts, copy-to-clipboard.

4) Testing (end-to-end MVP)
- One full pass: register/login → browse/search → view prompt → like/save → submit prompt → generate preview → see in listing.

**User stories (Phase 2)**
1. As a user, I want to browse and search prompts with filters so I can quickly find what I need.
2. As a user, I want to save and like prompts so I can build my personal library.
3. As a user, I want to copy a prompt to clipboard so I can use it instantly in Midjourney/ChatGPT.
4. As a creator, I want to submit a prompt with an image preview (upload/url/AI) so my listing looks professional.
5. As a creator, I want to see my submissions and their approval status so I can manage my catalog.

---

### Phase 3 — Monetization + Marketplace Commerce (Stripe/PayPal, credits, locking)
**Goal:** Real paid flows in test/sandbox with env-driven keys.

1) Data + business logic
- Plans: Free/Pro/Premium entitlements (feature flags).
- Credits ledger: purchase credits, spend credits, refunds, admin adjustments.
- Products: single prompt, bundles, packs; price, currency, discounting.
- Ownership: purchase records, download entitlements.
- Commission: configurable % per sale; creator earnings ledger.
- Withdrawals: request records (manual payout later).

2) Payments
- Stripe Checkout (test mode): buy credits, subscribe plan, buy pack.
- PayPal sandbox: parallel flow.
- Webhooks: payment success/failure; idempotency.

3) UX
- Prompt “locked” state until purchased; preview visible but full prompt revealed on ownership.
- Purchase history, invoices/receipts page.
- Creator sales/earnings dashboard.

4) Testing
- Stripe test purchase → webhook → credits granted → unlock prompt.
- PayPal sandbox purchase → same.

**User stories (Phase 3)**
1. As a user, I want to purchase credits so I can buy premium prompts.
2. As a user, I want to buy a prompt pack and download it so I can use prompts offline.
3. As a creator, I want to set prices and sell prompts so I can earn revenue.
4. As a creator, I want to view sales and earnings so I can track performance.
5. As a user, I want locked prompts to unlock instantly after payment so the experience feels premium.

---

### Phase 4 — Admin Panel + Analytics + Reviews/Reports
**Goal:** Operational marketplace controls.

1) Admin panel
- Users: suspend/promote.
- Prompts: approve/reject, manage featured.
- Categories/tags CRUD.
- Payments overview + refunds markers.
- Reports queue (flag content/users).
- Blog post CRUD (if not yet in Phase 5).

2) Reviews/ratings
- Verified purchase gating (only buyers can review paid items).
- Moderation hooks.

3) Analytics
- Per-prompt: views, CTR, favorites, conversion.
- Platform: revenue, active users, top categories.

**User stories (Phase 4)**
1. As an admin, I want to approve/reject prompts so marketplace quality stays high.
2. As an admin, I want to manage featured prompts so I can curate discovery.
3. As a user, I want to leave ratings/reviews so I can help others choose.
4. As a creator, I want analytics per prompt so I can improve listings.
5. As an admin, I want revenue/user analytics so I can run the business.

---

### Phase 5 — Blog + Newsletter + Affiliate/Referral + SEO + Deployment Docs
**Goal:** Growth + deployability on Hostinger VPS.

1) Content + SEO
- Blog section (admin-managed), SEO meta/OG, sitemap.xml, robots.txt.
- SEO-friendly prompt pages (server-render hints via prerendering strategy or static generation where possible).

2) Newsletter
- Store subscribers in DB + integration-ready adapter (SendGrid/Mailgun/Resend later).

3) Affiliate/referral
- Referral codes, attribution window, basic dashboard.

4) Deployment (Hostinger VPS)
- Clear VPS requirement note (shared hosting not suitable for FastAPI workers + Mongo + background tasks + webhooks).
- Docker Compose: frontend build + backend + MongoDB + Nginx reverse proxy + TLS notes.
- Supervisor/systemd for backend if not docker.
- Env, secrets, DB backup/restore, logs.

**User stories (Phase 5)**
1. As a visitor, I want SEO-friendly pages so I can discover prompts via Google.
2. As a user, I want to subscribe to a newsletter so I can get new pack drops.
3. As a creator, I want an affiliate code so I can drive traffic and earn referral rewards.
4. As an admin, I want to publish blog posts so I can market the platform.
5. As an owner, I want clear Hostinger VPS deployment steps so I can launch reliably.

## 3) Next Actions
1) Create `.env.example` covering: Mongo URI, JWT secrets, Google OAuth, Emergent LLM, Stripe, PayPal, upload settings.
2) Implement and run `test_core.py` until it passes (A/B/C).
3) Scaffold backend/frontend repo structure + CI lint/test hooks.
4) Build Phase 2 MVP endpoints + UI and complete one end-to-end workflow.

## 4) Success Criteria
- POC: `test_core.py` passes reliably on fresh setup.
- Phase 2: user can sign up/login, browse/search/filter, view prompt details, like/save, submit prompt w/ preview (upload/url/AI), and see it listed.
- Phase 3: Stripe test + PayPal sandbox purchases unlock prompts/credits correctly via webhooks.
- Phase 4: admin can moderate prompts/users; reviews + analytics function with real data.
- Phase 5: blog/SEO/newsletter/referrals working; complete Hostinger VPS deployment guide; README warns to change default admin password immediately.
