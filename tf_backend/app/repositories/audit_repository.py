from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import AuditLogDocument
from app.repositories.base import BaseRepository


class AuditRepository(BaseRepository[AuditLogDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "audit_logs", AuditLogDocument)
