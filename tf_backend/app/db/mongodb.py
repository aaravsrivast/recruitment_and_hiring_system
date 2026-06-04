"""MongoDB connection via Motor."""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.config import get_settings

settings = get_settings()
_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None

COLLECTIONS = [
    "tenants",
    "users",
    "sessions",
    "password_reset_tokens",
    "jobs",
    "applications",
    "candidate_profiles",
    "resumes",
    "match_scores",
    "interviews",
    "interview_sessions",
    "interview_evaluations",
    "rankings",
    "audit_logs",
    "usage_metrics",
    "files",
]


async def connect_mongodb() -> None:
    global _client, _db
    _client = AsyncIOMotorClient(settings.mongodb_url)
    _db = _client[settings.mongodb_db_name]
    await _ensure_indexes()


async def close_mongodb() -> None:
    global _client, _db
    if _client:
        _client.close()
    _client = None
    _db = None


def get_database() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("MongoDB not initialized")
    return _db


async def _ensure_indexes() -> None:
    db = get_database()
    await db.users.create_index([("email", 1)], unique=True)
    await db.users.create_index([("tenant_id", 1), ("email", 1)])
    await db.jobs.create_index([("tenant_id", 1), ("status", 1)])
    await db.jobs.create_index("public_slug", unique=True, sparse=True)
    await db.jobs.create_index("application_slug", unique=True, sparse=True)
    await db.applications.create_index([("tenant_id", 1), ("job_id", 1)])
    await db.applications.create_index([("job_id", 1), ("match_score", -1)])
    await db.sessions.create_index("refresh_token_jti", unique=True)
    await db.sessions.create_index("expires_at", expireAfterSeconds=0)
    await db.audit_logs.create_index([("tenant_id", 1), ("created_at", -1)])
    await db.interviews.create_index([("tenant_id", 1), ("job_id", 1)])
    await db.usage_metrics.create_index([("tenant_id", 1), ("period", 1)], unique=True)
