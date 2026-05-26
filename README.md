# SmartTax KE

AI-assisted tax compliance and fraud/risk insights prototype.

## Project overview

SmartTax KE is a full-stack prototype for Kenyan tax record keeping and KRA/iTax guidance.

- Backend: FastAPI, SQLAlchemy, JWT authentication, local knowledge base.
- Frontend: React, Vite, TypeScript, Tailwind CSS.
- Core flows: user auth, transaction recording, draft return calculations, risk alerts, and a tax-only assistant.

## Quick start (dev)

### 1) Backend (FastAPI)

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn smarttax.main:app --reload --port 5000
```

Optional: copy `backend/.env.example` to `backend/.env` and set `SMARTTAX_JWT_SECRET` (recommended outside demos).

Health check: `http://127.0.0.1:5000/api/health`

### 2) Frontend (React + Vite + Tailwind)

```powershell
cd frontend
cmd /c npm install
cmd /c npm run dev
```

Open: `http://localhost:5173`

Optional: copy `frontend/.env.example` to `frontend/.env.local` to set `VITE_API_URL` and/or enable `VITE_DEBUG_API`.

The frontend proxies API requests to the backend, so this should work too:

- `http://localhost:5173/api/health`

## What is implemented

- User registration and login with JWT auth.
- Transaction input and history for income/expenses.
- Draft return summary calculated from recorded transactions.
- Risk alerts and guidance based on transaction data.
- Tax assistant limited to KRA/iTax/tax queries using local knowledge files.
- Demo transaction seeding for new users on the Transactions page.

## Demo workflow

1. Register a user in the frontend.
2. Open the Transactions page.
3. If the account has no records, click "Load sample transactions".
4. Review the Draft Returns and Risk Alerts pages.
5. Ask the Tax Assistant a KRA/iTax question.

## Notes

- This is an academic prototype and does not integrate with live KRA/iTax systems.
- Add or improve tax reference notes in `backend/knowledge/` as `.md` or `.txt` files.
- The assistant only answers tax/KRA questions and rejects unrelated topics.

## XAMPP (optional)

See `xampp/README.md` for using:

- XAMPP MySQL as the database, or
- XAMPP Apache to serve the built website and proxy `/api` to the backend.

## Tax Assistant knowledge base

- Drop tax/KRA reference notes into `backend/knowledge/` as `.md` or `.txt`.
- The assistant refuses non-tax topics and will answer using the local knowledge base when possible.

### Import from KRA site (optional)

```powershell
cd backend
python scripts/import_kra_page.py "https://www.kra.go.ke/our-tutorials"
```

## Admin role (optional)

After you register a user, you can promote them to admin:

```powershell
cd backend
python scripts/promote_admin.py you@example.com
```

Seed demo transactions:

```powershell
cd backend
python scripts/seed_demo.py you@example.com
```

## Notes

- This is an academic prototype and does not integrate with live KRA/iTax systems.
