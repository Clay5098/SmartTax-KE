from datetime import date, datetime, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from smarttax.api.deps import current_user, db_session
from smarttax.models.transaction import Transaction
from smarttax.models.user import User

router = APIRouter()


class TransactionIn(BaseModel):
    date: date
    amount: Decimal = Field(gt=0)
    direction: str = Field(pattern="^(income|expense)$")
    category: str = Field(default="general", max_length=80)
    description: str | None = Field(default=None, max_length=500)
    counterparty: str | None = Field(default=None, max_length=120)


class TransactionOut(BaseModel):
    id: int
    date: date
    amount: Decimal
    direction: str
    category: str
    description: str | None
    counterparty: str | None
    created_at: datetime


@router.get("", response_model=list[TransactionOut])
def list_transactions(
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> list[TransactionOut]:
    rows = session.execute(
        select(Transaction)
        .where(Transaction.user_id == user.id)
        .order_by(Transaction.date.desc(), Transaction.id.desc())
    ).scalars().all()
    return [TransactionOut.model_validate(r, from_attributes=True) for r in rows]


@router.post("", response_model=TransactionOut)
def create_transaction(
    payload: TransactionIn,
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> TransactionOut:
    row = Transaction(user_id=user.id, **payload.model_dump())
    session.add(row)
    session.commit()
    session.refresh(row)
    return TransactionOut.model_validate(row, from_attributes=True)


@router.post("/seed-demo", response_model=list[TransactionOut])
def seed_demo_transactions(
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> list[TransactionOut]:
    existing = session.execute(
        select(Transaction).where(Transaction.user_id == user.id)
    ).scalars().all()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Demo data can only be seeded for a new account with no existing transactions.",
        )

    today = date.today()
    samples = [
        {
            "date": today - timedelta(days=28),
            "amount": Decimal("63000"),
            "direction": "income",
            "category": "sales",
            "description": "Product sales",
        },
        {
            "date": today - timedelta(days=24),
            "amount": Decimal("15000"),
            "direction": "income",
            "category": "services",
            "description": "Consulting services",
        },
        {
            "date": today - timedelta(days=21),
            "amount": Decimal("8400"),
            "direction": "expense",
            "category": "supplies",
            "description": "Office supplies",
        },
        {
            "date": today - timedelta(days=18),
            "amount": Decimal("7600"),
            "direction": "expense",
            "category": "rent",
            "description": "Office rent",
        },
        {
            "date": today - timedelta(days=14),
            "amount": Decimal("11000"),
            "direction": "income",
            "category": "sales",
            "description": "Local sales",
        },
        {
            "date": today - timedelta(days=10),
            "amount": Decimal("5400"),
            "direction": "expense",
            "category": "marketing",
            "description": "Marketing expense",
        },
        {
            "date": today - timedelta(days=7),
            "amount": Decimal("3100"),
            "direction": "expense",
            "category": "internet",
            "description": "Internet services",
        },
        {
            "date": today - timedelta(days=3),
            "amount": Decimal("19500"),
            "direction": "income",
            "category": "services",
            "description": "Consulting fee",
        },
    ]

    created_rows: list[TransactionOut] = []
    for item in samples:
        row = Transaction(user_id=user.id, **item, counterparty=None)
        session.add(row)
        session.flush()
        created_rows.append(TransactionOut.model_validate(row, from_attributes=True))

    session.commit()
    return created_rows


@router.put("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    payload: TransactionIn,
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> TransactionOut:
    row = session.get(Transaction, transaction_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    for k, v in payload.model_dump().items():
        setattr(row, k, v)

    session.commit()
    session.refresh(row)
    return TransactionOut.model_validate(row, from_attributes=True)


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
):
    row = session.get(Transaction, transaction_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    session.delete(row)
    session.commit()
    return {"deleted": True}
