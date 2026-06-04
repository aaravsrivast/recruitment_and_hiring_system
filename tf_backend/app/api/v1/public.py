"""Public endpoints (no auth) for job listings and candidate applications."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, UploadFile

from app.db.mongodb import get_database
from app.repositories.job_repository import JobRepository
from app.schemas.application import ApplicationDetailResponse, ApplicationSubmit
from app.schemas.job import PublicJobResponse
from app.services.application_service import ApplicationService
from app.services.job_service import JobService
from app.services.resume_service import ResumeService

router = APIRouter()


def get_job_service_public() -> JobService:
    return JobService(get_database())


def get_application_service_public() -> ApplicationService:
    return ApplicationService(get_database())


def get_resume_service_public() -> ResumeService:
    return ResumeService(get_database())


@router.get("/jobs/{slug}", response_model=PublicJobResponse)
async def public_job(
    slug: str,
    service: Annotated[JobService, Depends(get_job_service_public)],
):
    return await service.get_public(slug)


@router.get("/jobs/id/{job_id}", response_model=PublicJobResponse)
async def public_job_by_id(
    job_id: str,
    service: Annotated[JobService, Depends(get_job_service_public)],
):
    return await service.get_public_by_id(job_id)


@router.post("/apply/{slug}/resume")
async def public_apply_with_resume(
    slug: str,
    file: UploadFile = File(...),
    email: str = "",
    full_name: str = "",
    phone: str | None = None,
    job_service: Annotated[JobService, Depends(get_job_service_public)] = None,
    resume_service: Annotated[ResumeService, Depends(get_resume_service_public)] = None,
    app_service: Annotated[ApplicationService, Depends(get_application_service_public)] = None,
):
    repo = JobRepository(get_database())
    job = await repo.find_by_application_slug(slug)
    if not job:
        from app.core.exceptions import NotFoundError

        raise NotFoundError("Application link", slug)

    content = await file.read()
    parsed = await resume_service.parse_upload(
        content, file.filename or "resume.pdf", tenant_id=job.tenant_id
    )

    submission = ApplicationSubmit(
        job_id=job.id,
        email=email or parsed.email,
        full_name=full_name or parsed.name,
        phone=phone or parsed.phone,
        candidate_profile_id=parsed.profile_id,
        form_data={"source": "public_link"},
    )
    return await app_service.submit(job.tenant_id, submission)


@router.get("/apply/{slug}/job", response_model=PublicJobResponse)
async def public_apply_job(
    slug: str,
):
    repo = JobRepository(get_database())
    job = await repo.find_by_application_slug(slug)
    if not job:
        from app.core.exceptions import NotFoundError

        raise NotFoundError("Application link", slug)
    service = get_job_service_public()
    if job.public_slug:
        return await service.get_public(job.public_slug)
    return await service.get_public_by_id(job.id)


@router.post("/apply/{slug}", response_model=ApplicationDetailResponse)
async def public_apply(
    slug: str,
    data: ApplicationSubmit,
    job_service: Annotated[JobService, Depends(get_job_service_public)] = None,
    app_service: Annotated[ApplicationService, Depends(get_application_service_public)] = None,
):
    repo = JobRepository(get_database())
    job = await repo.find_by_application_slug(slug)
    if not job:
        from app.core.exceptions import NotFoundError

        raise NotFoundError("Application link", slug)
    data.job_id = job.id
    return await app_service.submit(job.tenant_id, data)
