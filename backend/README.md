# SmartTax KE (Backend)

FastAPI backend for SmartTax KE.

## Run (dev)

```powershell
cd backend
python -m uvicorn smarttax.main:app --reload --port 5000
```

API base: `http://localhost:5000/api`

## Env vars

Tip: copy `backend/.env.example` to `backend/.env` for local dev (loaded automatically).

- `SMARTTAX_DATABASE_URL` (optional) e.g. `sqlite:///./backend_data/smarttax.db`
- `SMARTTAX_JWT_SECRET` (required for any real deployment; backend warns if using the insecure default)
- `SMARTTAX_JWT_EXPIRES_MINUTES` (optional, default 120)
- `SMARTTAX_CORS_ALLOW_ORIGINS` (optional) comma-separated origins for frontend access

## Demo and sample data

- Seed demo transactions for a registered user:

```powershell
cd backend
python scripts/seed_demo.py you@example.com
```

- Or use the frontend Transactions page and click "Load sample transactions" when the account has no existing records.

## API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/transactions`
- `POST /api/transactions`
- `POST /api/transactions/seed-demo`
- `GET /api/returns/draft`
- `GET /api/risk/alerts`
- `POST /api/assistant/chat`
