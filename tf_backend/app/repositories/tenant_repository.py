from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import TenantDocument, UsageMetricDocument
from app.repositories.base import BaseRepository


class TenantRepository(BaseRepository[TenantDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "tenants", TenantDocument)

    async def find_by_slug(self, slug: str) -> TenantDocument | None:
        doc = await self.collection.find_one({"slug": slug})
        return self._from_doc(doc)


class UsageRepository(BaseRepository[UsageMetricDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "usage_metrics", UsageMetricDocument)

    async def increment(self, tenant_id: str, period: str, field: str, amount: int = 1) -> None:
        await self.collection.update_one(
            {"tenant_id": tenant_id, "period": period},
            {"$inc": {field: amount}},
            upsert=True,
        )
