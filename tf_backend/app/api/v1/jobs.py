from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.dependencies import (
    CurrentUser,
    get_current_user,
    get_job_service,
    get_tenant_id,
    require_permission,
)
from app.schemas.common import PaginatedResponse
from app.schemas.job import JobCreate, JobResponse, JobUpdate
from app.services.job_service import JobService

router = APIRouter()


@router.post("", response_model=JobResponse)
async def create_job(
    data: JobCreate,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    user: Annotated[CurrentUser, Depends(require_permission("job:*"))],
    service: Annotated[JobService, Depends(get_job_service)],
):
    return await service.create(tenant_id, data, user.user_id)


@router.get("", response_model=PaginatedResponse[JobResponse])
async def list_jobs(
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[CurrentUser, Depends(require_permission("job:*"))],
    service: Annotated[JobService, Depends(get_job_service)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: str | None = None,
):
    items, total = await service.list_jobs(tenant_id, page, page_size, status)
    pages = (total + page_size - 1) // page_size if total else 1
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[CurrentUser, Depends(require_permission("job:*"))],
    service: Annotated[JobService, Depends(get_job_service)],
):
    return await service.get(job_id, tenant_id)


@router.put("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: str,
    data: JobUpdate,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[CurrentUser, Depends(require_permission("job:*"))],
    service: Annotated[JobService, Depends(get_job_service)],
):
    return await service.update(job_id, tenant_id, data)


@router.delete("/{job_id}")
async def delete_job(
    job_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[CurrentUser, Depends(require_permission("job:*"))],
    service: Annotated[JobService, Depends(get_job_service)],
):
    await service.delete(job_id, tenant_id)
    return {"message": "Job deleted"}
