from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import ApplicationDocument, CandidateProfileDocument
from app.repositories.base import BaseRepository


class ApplicationRepository(BaseRepository[ApplicationDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "applications", ApplicationDocument)

    async def leaderboard(self, job_id: str, tenant_id: str, limit: int = 50) -> list[ApplicationDocument]:
        cursor = self.collection.find(
            {"job_id": job_id, "tenant_id": tenant_id, "match_score": {"$ne": None}},
        ).sort("match_score", -1).limit(limit)
        results: list[ApplicationDocument] = []
        async for doc in cursor:
            entity = self._from_doc(doc)
            if entity:
                results.append(entity)
        return results


class CandidateProfileRepository(BaseRepository[CandidateProfileDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "candidate_profiles", CandidateProfileDocument)
