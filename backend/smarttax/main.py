import smarttax.db as db
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import logging

from smarttax.api.routes import auth, transactions, assistant, returns, risk
from smarttax.core.config import settings

app = FastAPI(title="SmartTax KE API", version="0.1.0")
logger = logging.getLogger("smarttax")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup() -> None:
    if settings.jwt_secret == "dev-only-change-me":
        logger.warning(
            "SMARTTAX_JWT_SECRET is using the insecure default. "
            "Set SMARTTAX_JWT_SECRET in production."
        )
    db.init_db()

@app.get("/api/health")
def health():
    return {"ok": True}

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(transactions.router, prefix="/api/transactions", tags=["transactions"])
app.include_router(assistant.router, prefix="/api/assistant", tags=["assistant"])
app.include_router(returns.router, prefix="/api/returns", tags=["returns"])
app.include_router(risk.router, prefix="/api/risk", tags=["risk"])
