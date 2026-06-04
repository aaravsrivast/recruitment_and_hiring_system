from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import InterviewDocument, RankingDocument
from app.repositories.base import BaseRepository


class InterviewRepository(BaseRepository[InterviewDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "interviews", InterviewDocument)

    async def find_by_job(self, job_id: str, tenant_id: str) -> list[InterviewDocument]:
        cursor = self.collection.find({"job_id": job_id, "tenant_id": tenant_id})
        results: list[InterviewDocument] = []
        async for doc in cursor:
            entity = self._from_doc(doc)
            if entity:
                results.append(entity)
        return results


class RankingRepository(BaseRepository[RankingDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "rankings", RankingDocument)

    async def get_job_rankings(self, job_id: str, tenant_id: str) -> list[RankingDocument]:
        cursor = self.collection.find(
            {"job_id": job_id, "tenant_id": tenant_id},
        ).sort("rank", 1)
        results: list[RankingDocument] = []
        async for doc in cursor:
            entity = self._from_doc(doc)
            if entity:
                results.append(entity)
        return results
