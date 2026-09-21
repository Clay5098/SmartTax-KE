from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from smarttax.api.deps import current_user, db_session
from smarttax.core.security import (
    create_access_token,
    create_password_reset_token,
    hash_password,
    hash_reset_token,
    verify_password,
)
from smarttax.models.password_reset import PasswordResetToken
from smarttax.models.user import User

router = APIRouter()


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str


class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=200)
    email: EmailStr
    password: str = Field(min_length=8, max_length=200)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class PasswordResetRequestIn(BaseModel):
    email: EmailStr


class PasswordResetRequestOut(BaseModel):
    message: str
    reset_token: str | None = None


class PasswordResetConfirmIn(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    password: str = Field(min_length=8, max_length=200)


@router.post("/register", response_model=TokenOut)
def register(payload: RegisterIn, session: Session = Depends(db_session)) -> TokenOut:
    existing = session.execute(select(User).where(User.email == payload.email)).scalar_one_or_none()
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(
        full_name=payload.full_name,
        email=str(payload.email),
        password_hash=hash_password(payload.password),
        role="taxpayer",
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    token = create_access_token(subject=str(user.id), extra={"role": user.role})
    return TokenOut(access_token=token, user=UserOut.model_validate(user, from_attributes=True))


@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn, session: Session = Depends(db_session)) -> TokenOut:
    user = session.execute(select(User).where(User.email == payload.email)).scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(subject=str(user.id), extra={"role": user.role})
    return TokenOut(access_token=token, user=UserOut.model_validate(user, from_attributes=True))


@router.post("/password-reset/request", response_model=PasswordResetRequestOut)
def request_password_reset(
    payload: PasswordResetRequestIn,
    session: Session = Depends(db_session),
) -> PasswordResetRequestOut:
    user = session.execute(select(User).where(User.email == payload.email)).scalar_one_or_none()
    message = "If an account exists for that email, a password reset token has been created."
    if user is None:
        return PasswordResetRequestOut(message=message)

    session.execute(delete(PasswordResetToken).where(PasswordResetToken.user_id == user.id))
    token, token_hash = create_password_reset_token()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    session.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=now + timedelta(minutes=30),
        )
    )
    session.commit()

    # Email delivery is not configured yet, so the prototype returns the token for local testing.
    return PasswordResetRequestOut(message=message, reset_token=token)


@router.post("/password-reset/confirm")
def confirm_password_reset(
    payload: PasswordResetConfirmIn,
    session: Session = Depends(db_session),
) -> dict[str, str]:
    reset = session.execute(
        select(PasswordResetToken).where(PasswordResetToken.token_hash == hash_reset_token(payload.token))
    ).scalar_one_or_none()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    if reset is None or reset.used_at is not None or reset.expires_at <= now:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reset token is invalid or expired")

    user = session.get(User, reset.user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reset token is invalid or expired")

    user.password_hash = hash_password(payload.password)
    reset.used_at = now
    session.commit()
    return {"message": "Password reset successfully. You can now sign in."}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)) -> UserOut:
    return UserOut.model_validate(user, from_attributes=True)
