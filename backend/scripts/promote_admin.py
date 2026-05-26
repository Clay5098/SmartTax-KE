import sys

from sqlalchemy import select

from smarttax.db import SessionLocal, init_db
from smarttax.models.user import User


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python scripts/promote_admin.py <email>")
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

        user.role = "admin"
        session.commit()
        print(f"Promoted to admin: {email}")
        return 0
    finally:
        session.close()


if __name__ == "__main__":
    raise SystemExit(main())
