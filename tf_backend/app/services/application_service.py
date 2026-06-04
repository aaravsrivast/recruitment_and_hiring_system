from datetime import datetime

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.exceptions import NotFoundError, ValidationError
from app.domain.documents import ApplicationDocument
from app.domain.enums import ApplicationStatus
from app.repositories.application_repository import (
    ApplicationRepository,
    CandidateProfileRepository,
)
from app.repositories.job_repository import JobRepository
from app.schemas.application import (
    ApplicationDetailResponse,
    ApplicationResponse,
    ApplicationSubmit,
    CandidateListItem,
    LeaderboardEntry,
    LeaderboardResponse,
)
from app.schemas.matching import MatchResultResponse
from app.services.matching_service import MatchingService
from app.services.tenant_service import TenantService


class ApplicationService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.applications = ApplicationRepository(db)
        self.jobs = JobRepository(db)
        self.profiles = CandidateProfileRepository(db)
        self.matching = MatchingService(db)
        self.tenant_service = TenantService(db)

    async def submit(
        self,
        tenant_id: str,
        data: ApplicationSubmit,
        auto_match: bool = True,
    ) -> ApplicationDetailResponse:
        job = await self.jobs.find_by_id(data.job_id, tenant_id)
        if not job:
            raise NotFoundError("Job", data.job_id)
        if job.application_deadline and job.application_deadline < datetime.utcnow():
            raise ValidationError("Application deadline has passed")

        match_score = None
        match_details = None
        if auto_match and data.candidate_profile_id:
            from app.schemas.matching import MatchRequest

            result = await self.matching.match(
                tenant_id,
                MatchRequest(
                    job_id=data.job_id,
                    candidate_profile_id=data.candidate_profile_id,
                ),
            )
            match_score = result.score
            match_details = result

        app = ApplicationDocument(
            tenant_id=tenant_id,
            job_id=data.job_id,
            candidate_profile_id=data.candidate_profile_id,
            resume_file_id=data.resume_file_id,
            status=ApplicationStatus.SUBMITTED,
            form_data={
                **data.form_data,
                "email": data.email,
                "full_name": data.full_name,
                "phone": data.phone,
            },
            match_score=match_score,
            match_details=match_details.model_dump() if match_details else {},
        )
        created = await self.applications.create(app)
        await self.tenant_service.track_usage(tenant_id, "applications_received")
        await self._update_ranks(tenant_id, data.job_id)
        return self._to_detail(created, match_details)

    async def _update_ranks(self, tenant_id: str, job_id: str) -> None:
        apps = await self.applications.leaderboard(job_id, tenant_id, limit=500)
        for rank, app in enumerate(apps, start=1):
            if app.id:
                await self.applications.update(
                    app.id, {"rank": rank}, tenant_id
                )

    async def get(self, app_id: str, tenant_id: str) -> ApplicationDetailResponse:
        app = await self.applications.find_by_id(app_id, tenant_id)
        if not app:
            raise NotFoundError("Application", app_id)
        details = None
        if app.match_details:
            details = MatchResultResponse.model_validate(app.match_details)
        return self._to_detail(app, details)

    async def list_for_tenant(
        self,
        tenant_id: str,
        page: int = 1,
        page_size: int = 20,
        job_id: str | None = None,
    ) -> tuple[list[CandidateListItem], int]:
        filt = {"job_id": job_id} if job_id else None
        items, total = await self.applications.list(
            tenant_id=tenant_id,
            filter_extra=filt,
            skip=(page - 1) * page_size,
            limit=page_size,
            sort=[("match_score", -1), ("created_at", -1)],
        )
        job_titles: dict[str, str] = {}
        result: list[CandidateListItem] = []
        for app in items:
            if app.job_id not in job_titles:
                job = await self.jobs.find_by_id(app.job_id, tenant_id)
                job_titles[app.job_id] = job.title if job else "Unknown role"
            result.append(
                CandidateListItem(
                    id=app.id,
                    job_id=app.job_id,
                    job_title=job_titles[app.job_id],
                    full_name=app.form_data.get("full_name", "Unknown"),
                    email=app.form_data.get("email"),
                    location=app.form_data.get("location") or app.form_data.get("phone"),
                    status=app.status,
                    match_score=app.match_score,
                    rank=app.rank,
                    created_at=app.created_at,
                )
            )
        return result, total

    async def list_by_job(
        self, job_id: str, tenant_id: str, page: int = 1, page_size: int = 20
    ) -> tuple[list[ApplicationResponse], int]:
        items, total = await self.applications.list(
            tenant_id=tenant_id,
            filter_extra={"job_id": job_id},
            skip=(page - 1) * page_size,
            limit=page_size,
            sort=[("match_score", -1)],
        )
        return [self._to_response(a) for a in items], total

    async def generate_leaderboard(self, job_id: str, tenant_id: str) -> LeaderboardResponse:
        job = await self.jobs.find_by_id(job_id, tenant_id)
        if not job:
            raise NotFoundError("Job", job_id)
        apps = await self.applications.leaderboard(job_id, tenant_id)
        entries = []
        for app in apps:
            name = app.form_data.get("full_name", "Unknown")
            entries.append(
                LeaderboardEntry(
                    rank=app.rank or 0,
                    application_id=app.id,
                    candidate_name=name,
                    match_score=app.match_score or 0.0,
                    status=app.status,
                )
            )
        return LeaderboardResponse(
            job_id=job_id,
            generated_at=datetime.utcnow(),
            entries=entries,
        )

    def _to_response(self, app: ApplicationDocument) -> ApplicationResponse:
        return ApplicationResponse(
            id=app.id,
            tenant_id=app.tenant_id,
            job_id=app.job_id,
            status=app.status,
            form_data=app.form_data,
            match_score=app.match_score,
            rank=app.rank,
            created_at=app.created_at,
        )

    def _to_detail(
        self, app: ApplicationDocument, match: MatchResultResponse | None
    ) -> ApplicationDetailResponse:
        return ApplicationDetailResponse(
            id=app.id,
            tenant_id=app.tenant_id,
            job_id=app.job_id,
            status=app.status,
            form_data=app.form_data,
            match_score=app.match_score,
            rank=app.rank,
            created_at=app.created_at,
            match_details=match,
            candidate_profile_id=app.candidate_profile_id,
        )
