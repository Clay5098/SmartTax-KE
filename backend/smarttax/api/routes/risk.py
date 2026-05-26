from decimal import Decimal

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from smarttax.api.deps import current_user, db_session
from smarttax.models.transaction import Transaction
from smarttax.models.user import User

router = APIRouter()


class RiskAlert(BaseModel):
    title: str
    description: str
    severity: str


class RiskSummary(BaseModel):
    total_transactions: int
    total_income: float
    total_expense: float
    net_income: float
    risk_score: int
    alerts: list[RiskAlert]


@router.get('/alerts', response_model=RiskSummary)
def get_risk_alerts(
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> RiskSummary:
    rows = session.execute(
        select(Transaction).where(Transaction.user_id == user.id)
    ).scalars().all()

    total_transactions = len(rows)
    total_income = sum(float(row.amount) for row in rows if row.direction == 'income')
    total_expense = sum(float(row.amount) for row in rows if row.direction == 'expense')
    net_income = total_income - total_expense

    alerts: list[RiskAlert] = []
    score = 40

    if total_transactions == 0:
        alerts.append(
            RiskAlert(
                title='No transactions recorded',
                description='Without transaction data, draft returns and compliance checks cannot be generated.',
                severity='High',
            )
        )
        score = 95
    else:
        if total_transactions < 5:
            alerts.append(
                RiskAlert(
                    title='Low transaction count',
                    description='Fewer than five records make it hard to produce reliable return estimates.',
                    severity='Medium',
                )
            )
            score += 15

        large_expense = [row for row in rows if row.direction == 'expense' and float(row.amount) > 100000]
        if large_expense:
            alerts.append(
                RiskAlert(
                    title='Large expense entries',
                    description='High-value expenses should be backed by receipts or VAT invoices.',
                    severity='High',
                )
            )
            score += 20

        if total_expense > total_income * 0.75 and total_income > 0:
            alerts.append(
                RiskAlert(
                    title='High expense ratio',
                    description='Expenses are very close to income, which can increase scrutiny during review.',
                    severity='Medium',
                )
            )
            score += 15

        missing_details = [row for row in rows if not row.description or row.category == 'general']
        if len(missing_details) >= 2:
            alerts.append(
                RiskAlert(
                    title='Unclear transaction details',
                    description='Provide better descriptions and categories for improved tax records.',
                    severity='Low',
                )
            )
            score += 10

        if net_income < 0:
            alerts.append(
                RiskAlert(
                    title='Net loss position',
                    description='A loss position is valid, but ensure expenses are legitimate and documented.',
                    severity='Low',
                )
            )
            score += 5

    score = min(100, score)

    if total_transactions > 0 and not alerts:
        alerts.append(
            RiskAlert(
                title='No immediate risks detected',
                description='Your current records look balanced, but keep documentation up to date.',
                severity='Low',
            )
        )
        score = max(score, 20)

    return RiskSummary(
        total_transactions=total_transactions,
        total_income=total_income,
        total_expense=total_expense,
        net_income=net_income,
        risk_score=score,
        alerts=alerts,
    )
