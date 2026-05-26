# SmartTax KE — Project File Map (for Panel)

This repo is intentionally kept small: only source code + minimal docs.

## Top level

- `README.md` — how to run the project (backend + frontend)
- `PROJECT_FILES.md` — this file (quick file map)
- `backend/` — FastAPI API + database + assistant knowledge base
- `frontend/` — React UI (modern UI/UX with icons, fonts, dark mode)
- `xampp/` — XAMPP Apache/MySQL setup notes (optional demo setup)

## Backend (`backend/`)

Entry point:

- `backend/smarttax/main.py` — FastAPI app + routes

Core modules:

- `backend/smarttax/core/config.py` — environment settings (DB URL, JWT secret)
- `backend/smarttax/core/security.py` — password hashing (bcrypt) + JWT encode/decode
- `backend/smarttax/db.py` — SQLAlchemy engine/session + auto-create tables

API routes:

- `backend/smarttax/api/routes/auth.py` — register/login/me (JWT)
- `backend/smarttax/api/routes/transactions.py` — transactions CRUD
- `backend/smarttax/api/routes/assistant.py` — Tax Assistant (tax-only scope + knowledge-base search)
- `backend/smarttax/api/deps.py` — auth dependencies (current user, admin guard)

Database models:

- `backend/smarttax/models/user.py`
- `backend/smarttax/models/transaction.py`
- `backend/smarttax/models/chat.py`

Knowledge base (assistant “training”):

- `backend/knowledge/README.md` — where to put KRA/tax docs
- `backend/knowledge/faqs.md` — starter tax/KRA FAQ notes

Scripts (for demo/testing):

- `backend/scripts/seed_demo.py` — generate demo transactions for a user
- `backend/scripts/promote_admin.py` — promote a user to admin
- `backend/scripts/import_kra_page.py` — import official KRA pages into the knowledge base

Runtime data:

- `backend/backend_data/` — SQLite DB is created here during development (not source code)

## Frontend (`frontend/`)

Entry points:

- `frontend/index.html` — app shell + font imports
- `frontend/src/main.tsx` — bootstraps app + theme init
- `frontend/src/App.tsx` — routes (login/register + protected app)

UI/UX structure:

- `frontend/src/components/AppShell.tsx` — navigation layout + icons + theme toggle
- `frontend/src/pages/*` — screens (Dashboard, Transactions, Assistant, etc.)
- `frontend/src/index.css` — Tailwind + design tokens (colors, typography)

Frontend helpers:

- `frontend/src/lib/api.ts` — API calls to backend (uses `/api` paths)
- `frontend/src/lib/auth_storage.ts` — token/user storage
- `frontend/src/lib/theme.ts` — dark/light theme

## XAMPP (`xampp/`)

- `xampp/README.md` — how to serve the UI on `http://localhost` with Apache and proxy `/api` to FastAPI.

## What to demo (5 minutes)

1) Register → Login
2) Add a few transactions
3) Open “Tax Assistant” and ask a tax/iTax question
4) Show that non-tax questions are refused (scope control)

