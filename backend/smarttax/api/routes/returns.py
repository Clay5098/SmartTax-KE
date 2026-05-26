from decimal import Decimal

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from smarttax.api.deps import current_user, db_session
from smarttax.models.transaction import Transaction
from smarttax.models.user import User

router = APIRouter()


class ReturnDraftItem(BaseModel):
    label: str
    amount: float
    detail: str | None = None


class ReturnDraftOut(BaseModel):
    period: str
    total_income: float
    total_expense: float
    net_income: float
    estimated_vat_liability: float
    draft_items: list[ReturnDraftItem]
    notes: list[str]


@router.get('/draft', response_model=ReturnDraftOut)
def get_draft_return(
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> ReturnDraftOut:
    rows = session.execute(
        select(Transaction).where(Transaction.user_id == user.id)
    ).scalars().all()

    total_income = sum(float(row.amount) for row in rows if row.direction == 'income')
    total_expense = sum(float(row.amount) for row in rows if row.direction == 'expense')
    net_income = total_income - total_expense
    vat_on_sales = total_income * 0.16
    input_vat = total_expense * 0.16
    estimated_vat_liability = max(0.0, vat_on_sales - input_vat)

    draft_items = [
        ReturnDraftItem(
            label='Total income recorded',
            amount=total_income,
            detail='Sum of income transactions for the current data set.',
        ),
        ReturnDraftItem(
            label='Total expenses recorded',
            amount=total_expense,
            detail='Sum of expense transactions for the current data set.',
        ),
        ReturnDraftItem(
            label='Net taxable profit',
            amount=net_income,
            detail='Income minus expenses; used for income tax estimation.',
        ),
        ReturnDraftItem(
            label='Estimated VAT liability',
            amount=estimated_vat_liability,
            detail='Simple estimate using 16% VAT on sales and purchases.',
        ),
    ]

    notes = [
        'This draft uses recorded transactions to estimate your return position.',
        'VAT liability is calculated with a simple 16% assumption for prototype purposes.',
    ]
    if total_income == 0 and total_expense == 0:
        notes.insert(0, 'No transactions have been recorded yet. Add income or expense entries first.')
    elif total_income == 0:
        notes.append('No income records found yet. Income is required to draft a complete return.')

    return ReturnDraftOut(
        period='All recorded transactions',
        total_income=total_income,
        total_expense=total_expense,
        net_income=net_income,
        estimated_vat_liability=estimated_vat_liability,
        draft_items=draft_items,
        notes=notes,
    )
