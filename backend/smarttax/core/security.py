from datetime import datetime, timedelta, timezone
from typing import Any
import hashlib

import bcrypt
from jose import jwt

from smarttax.core.config import settings


def _bcrypt_input(password: str) -> bytes:
    raw = password.encode("utf-8")
    # bcrypt only uses the first 72 bytes; pre-hash to keep behavior consistent for long secrets
    if len(raw) > 72:
        raw = hashlib.sha256(raw).digest()
    return raw


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(_bcrypt_input(password), salt).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(_bcrypt_input(password), password_hash.encode("utf-8"))
    except Exception:
        return False


def create_access_token(*, subject: str, extra: dict[str, Any] | None = None) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=settings.jwt_expires_minutes)

    payload: dict[str, Any] = {
        "sub": subject,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }
    if extra:
        payload.update(extra)

    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
