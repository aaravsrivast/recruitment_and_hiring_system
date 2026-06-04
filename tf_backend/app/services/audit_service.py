from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import AuditLogDocument
from app.repositories.audit_repository import AuditRepository


class AuditService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.repo = AuditRepository(db)

    async def log(
        self,
        action: str,
        resource_type: str,
        tenant_id: str | None = None,
        user_id: str | None = None,
        resource_id: str | None = None,
        details: dict | None = None,
        ip_address: str | None = None,
    ) -> None:
        entry = AuditLogDocument(
            tenant_id=tenant_id,
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details or {},
            ip_address=ip_address,
        )
        await self.repo.create(entry)
