from dataclasses import dataclass
import os

try:
    from dotenv import load_dotenv  # type: ignore
except Exception:  # pragma: no cover
    load_dotenv = None  # type: ignore

if load_dotenv is not None:
    load_dotenv()


def _env(name: str, default: str) -> str:
    v = os.getenv(name)
    return v if v is not None and v != "" else default


def _env_int(name: str, default: int) -> int:
    v = os.getenv(name)
    if v is None or v == "":
        return default
    try:
        return int(v)
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    database_url: str
    jwt_secret: str
    jwt_algorithm: str
    jwt_expires_minutes: int
    cors_allow_origins: list[str]


settings = Settings(
    database_url=_env("SMARTTAX_DATABASE_URL", "sqlite:///./backend_data/smarttax.db"),
    jwt_secret=_env("SMARTTAX_JWT_SECRET", "dev-only-change-me"),
    jwt_algorithm=_env("SMARTTAX_JWT_ALGORITHM", "HS256"),
    jwt_expires_minutes=_env_int("SMARTTAX_JWT_EXPIRES_MINUTES", 120),
    cors_allow_origins=[o.strip() for o in _env("SMARTTAX_CORS_ALLOW_ORIGINS", "http://localhost:5173,http://localhost:5174,http://localhost:5175").split(",") if o.strip()],
)
