import secrets

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.config import get_settings
from app.core.exceptions import NotFoundError
from app.domain.documents import JobDocument
from app.repositories.job_repository import JobRepository
from app.schemas.job import JobCreate, JobResponse, JobUpdate, PublicJobResponse

settings = get_settings()


class JobService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.jobs = JobRepository(db)

    def _build_urls(self, job: JobDocument) -> tuple[str | None, str | None]:
        frontend = settings.frontend_base_url.rstrip("/")
        public = f"{frontend}/jobs/{job.public_slug}" if job.public_slug else None
        apply = (
            f"{frontend}/candidate/apply?slug={job.application_slug}"
            if job.application_slug
            else None
        )
        return public, apply

    async def _applicant_count(self, job_id: str, tenant_id: str) -> int:
        return await self.jobs.collection.database.applications.count_documents(
            {"job_id": job_id, "tenant_id": tenant_id}
        )

    async def _to_response(self, job: JobDocument, *, with_count: bool = True) -> JobResponse:
        public_url, apply_url = self._build_urls(job)
        count = await self._applicant_count(job.id, job.tenant_id) if with_count and job.id else 0
        return JobResponse(
            id=job.id,
            tenant_id=job.tenant_id,
            title=job.title,
            department=job.department,
            description=job.description,
            responsibilities=job.responsibilities,
            required_skills=job.required_skills,
            preferred_skills=job.preferred_skills,
            experience=job.experience,
            salary_range=job.salary_range,
            location=job.location,
            employment_type=job.employment_type,
            status=job.status,
            application_deadline=job.application_deadline,
            evaluation_criteria=job.evaluation_criteria,
            public_job_url=public_url,
            application_url=apply_url,
            public_slug=job.public_slug,
            application_slug=job.application_slug,
            applicant_count=count,
            created_at=job.created_at,
            updated_at=job.updated_at,
        )

    async def create(self, tenant_id: str, data: JobCreate, created_by: str | None) -> JobResponse:
        slug_base = secrets.token_urlsafe(8)
        job = JobDocument(
            tenant_id=tenant_id,
            title=data.title,
            department=data.department,
            description=data.description,
            responsibilities=data.responsibilities,
            required_skills=data.required_skills,
            preferred_skills=data.preferred_skills,
            experience=data.experience,
            salary_range=data.salary_range,
            location=data.location,
            employment_type=data.employment_type,
            status=data.status,
            application_deadline=data.application_deadline,
            evaluation_criteria=data.evaluation_criteria,
            public_slug=f"job-{slug_base}",
            application_slug=f"apply-{slug_base}",
            created_by=created_by,
        )
        created = await self.jobs.create(job)
        return await self._to_response(created)

    async def list_jobs(
        self, tenant_id: str, page: int = 1, page_size: int = 20, status: str | None = None
    ) -> tuple[list[JobResponse], int]:
        filt = {"status": status} if status else None
        items, total = await self.jobs.list(
            tenant_id=tenant_id,
            filter_extra=filt,
            skip=(page - 1) * page_size,
            limit=page_size,
            sort=[("created_at", -1)],
        )
        responses = [await self._to_response(j) for j in items]
        return responses, total

    async def get(self, job_id: str, tenant_id: str) -> JobResponse:
        job = await self.jobs.find_by_id(job_id, tenant_id)
        if not job:
            raise NotFoundError("Job", job_id)
        return await self._to_response(job)

    async def update(self, job_id: str, tenant_id: str, data: JobUpdate) -> JobResponse:
        updated = await self.jobs.update(job_id, data.model_dump(exclude_unset=True), tenant_id)
        if not updated:
            raise NotFoundError("Job", job_id)
        return await self._to_response(updated)

    async def delete(self, job_id: str, tenant_id: str) -> None:
        if not await self.jobs.delete(job_id, tenant_id):
            raise NotFoundError("Job", job_id)

    async def get_public(self, slug: str) -> PublicJobResponse:
        job = await self.jobs.find_by_public_slug(slug)
        if not job:
            raise NotFoundError("Job", slug)
        return self._to_public(job)

    async def get_public_by_id(self, job_id: str) -> PublicJobResponse:
        job = await self.jobs.find_published_by_id(job_id)
        if not job:
            job = await self.jobs.find_by_public_slug(job_id)
        if not job:
            raise NotFoundError("Job", job_id)
        return self._to_public(job)

    def _to_public(self, job: JobDocument) -> PublicJobResponse:
        _, apply_url = self._build_urls(job)
        return PublicJobResponse(
            id=job.id,
            title=job.title,
            department=job.department,
            description=job.description,
            location=job.location,
            employment_type=job.employment_type,
            salary_range=job.salary_range,
            required_skills=job.required_skills,
            responsibilities=job.responsibilities,
            application_deadline=job.application_deadline,
            application_url=apply_url or "",
            public_slug=job.public_slug,
            application_slug=job.application_slug,
        )
