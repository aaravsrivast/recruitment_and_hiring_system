from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import JobDocument
from app.repositories.base import BaseRepository


class JobRepository(BaseRepository[JobDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "jobs", JobDocument)

    async def find_by_public_slug(self, slug: str) -> JobDocument | None:
        doc = await self.collection.find_one({"public_slug": slug, "status": "published"})
        return self._from_doc(doc)

    async def find_by_application_slug(self, slug: str) -> JobDocument | None:
        doc = await self.collection.find_one({"application_slug": slug})
        return self._from_doc(doc)

    async def find_published_by_id(self, job_id: str) -> JobDocument | None:
        if not ObjectId.is_valid(job_id):
            return None
        doc = await self.collection.find_one(
            {"_id": ObjectId(job_id), "status": "published"}
        )
        return self._from_doc(doc)
