import random
import sys
from datetime import date, timedelta

from sqlalchemy import select

from smarttax.db import SessionLocal, init_db
from smarttax.models.transaction import Transaction
from smarttax.models.user import User

CATEGORIES = [
    "sales",
    "consulting",
    "transport",
    "rent",
    "utilities",
    "supplies",
    "marketing",
    "internet",
    "meals",
]


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python scripts/seed_demo.py <email>")
        return 2

    email = sys.argv[1].strip().lower()
    if not email:
        print("Email is required")
        return 2

    init_db()

    session = SessionLocal()
    try:
        user = session.execute(select(User).where(User.email == email)).scalar_one_or_none()
        if user is None:
            print(f"User not found: {email}")
            return 1

        today = date.today()
        start = today - timedelta(days=60)

        for i in range(40):
            d = start + timedelta(days=random.randint(0, 60))
            direction = "income" if random.random() < 0.45 else "expense"
            base = random.uniform(500, 12000)
            amount = round(base * (2.2 if direction == "income" else 1.0), 2)
            category = random.choice(CATEGORIES)
            desc = (
                f"{category.title()} invoice" if direction == "income" else f"{category.title()} cost"
            )

            session.add(
                Transaction(
                    user_id=user.id,
                    date=d,
                    amount=amount,
                    direction=direction,
                    category=category,
                    description=desc,
                    counterparty=None,
                )
            )

        session.commit()
        print(f"Seeded demo transactions for: {email}")
        return 0
    finally:
        session.close()


if __name__ == "__main__":
    raise SystemExit(main())
