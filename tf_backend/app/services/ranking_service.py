"""Weighted candidate ranking service."""

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.exceptions import NotFoundError
from app.domain.documents import RankingDocument
from app.repositories.application_repository import (
    ApplicationRepository,
    CandidateProfileRepository,
)
from app.repositories.interview_repository import InterviewRepository, RankingRepository
from app.repositories.job_repository import JobRepository
from app.schemas.ranking import JobRankingResponse, WeightedRankingEntry

WEIGHTS = {
    "resume_score": 0.40,
    "job_match_score": 0.30,
    "interview_score": 0.30,
}


class RankingService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.rankings = RankingRepository(db)
        self.applications = ApplicationRepository(db)
        self.interviews = InterviewRepository(db)
        self.profiles = CandidateProfileRepository(db)
        self.jobs = JobRepository(db)

    async def generate_job_ranking(
        self, job_id: str, tenant_id: str
    ) -> JobRankingResponse:
        job = await self.jobs.find_by_id(job_id, tenant_id)
        if not job:
            raise NotFoundError("Job", job_id)

        apps, _ = await self.applications.list(
            tenant_id=tenant_id,
            filter_extra={"job_id": job_id},
            limit=500,
        )
        interviews = await self.interviews.find_by_job(job_id, tenant_id)
        interview_by_candidate = {
            i.candidate_id: i.final_score or 0.0 for i in interviews
        }

        entries: list[WeightedRankingEntry] = []
        for app in apps:
            resume_score = min(10.0, (len(app.form_data) > 0) * 7 + 3)
            job_match = app.match_score or 0.0
            interview_score = interview_by_candidate.get(
                app.candidate_profile_id or "", 0.0
            )
            weighted = (
                resume_score * WEIGHTS["resume_score"]
                + job_match * WEIGHTS["job_match_score"]
                + interview_score * WEIGHTS["interview_score"]
            )
            name = app.form_data.get("full_name", "Unknown")
            entries.append(
                WeightedRankingEntry(
                    rank=0,
                    candidate_id=app.candidate_profile_id or "",
                    application_id=app.id,
                    candidate_name=name,
                    resume_score=round(resume_score, 1),
                    job_match_score=round(job_match, 1),
                    interview_score=round(interview_score, 1),
                    weighted_score=round(weighted, 1),
                )
            )

        entries.sort(key=lambda e: e.weighted_score, reverse=True)
        for i, entry in enumerate(entries, start=1):
            entry.rank = i
            ranking = RankingDocument(
                tenant_id=tenant_id,
                job_id=job_id,
                candidate_id=entry.candidate_id,
                application_id=entry.application_id,
                resume_score=entry.resume_score,
                job_match_score=entry.job_match_score,
                interview_score=entry.interview_score,
                weighted_score=entry.weighted_score,
                rank=i,
            )
            await self.rankings.collection.update_one(
                {
                    "tenant_id": tenant_id,
                    "job_id": job_id,
                    "application_id": entry.application_id,
                },
                {"$set": ranking.model_dump(exclude={"id"})},
                upsert=True,
            )

        return JobRankingResponse(
            job_id=job_id,
            weights=WEIGHTS,
            candidates=entries[:20],
        )
