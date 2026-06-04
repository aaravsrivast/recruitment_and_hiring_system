from motor.motor_asyncio import AsyncIOMotorDatabase

from app.ai.scoring_engine import ScoringEngine
from app.core.exceptions import NotFoundError
from app.repositories.application_repository import CandidateProfileRepository
from app.repositories.job_repository import JobRepository
from app.schemas.matching import MatchRequest, MatchResultResponse


class MatchingService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.jobs = JobRepository(db)
        self.profiles = CandidateProfileRepository(db)
        self.engine = ScoringEngine()

    async def match(self, tenant_id: str, request: MatchRequest) -> MatchResultResponse:
        job = await self.jobs.find_by_id(request.job_id, tenant_id)
        if not job:
            raise NotFoundError("Job", request.job_id)
        profile = await self.profiles.find_by_id(request.candidate_profile_id)
        if not profile:
            raise NotFoundError("Candidate profile", request.candidate_profile_id)
        return await self.engine.compute_match(job, profile, tenant_id)
