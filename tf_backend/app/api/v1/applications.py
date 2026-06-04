from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.dependencies import (
    get_application_service,
    get_tenant_id,
    require_permission,
)
from app.schemas.application import (
    ApplicationDetailResponse,
    ApplicationResponse,
    ApplicationSubmit,
    CandidateListItem,
    LeaderboardResponse,
)
from app.schemas.common import PaginatedResponse
from app.services.application_service import ApplicationService

router = APIRouter()


@router.get("", response_model=PaginatedResponse[CandidateListItem])
async def list_applications(
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("application:*"))],
    service: Annotated[ApplicationService, Depends(get_application_service)],
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    job_id: str | None = None,
):
    items, total = await service.list_for_tenant(tenant_id, page, page_size, job_id)
    pages = (total + page_size - 1) // page_size if total else 1
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("", response_model=ApplicationDetailResponse)
async def submit_application(
    data: ApplicationSubmit,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("application:*"))],
    service: Annotated[ApplicationService, Depends(get_application_service)],
):
    return await service.submit(tenant_id, data)


@router.get("/{application_id}", response_model=ApplicationDetailResponse)
async def get_application(
    application_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("application:*"))],
    service: Annotated[ApplicationService, Depends(get_application_service)],
):
    return await service.get(application_id, tenant_id)


@router.get("/job/{job_id}", response_model=PaginatedResponse[ApplicationResponse])
async def list_applications(
    job_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("application:*"))],
    service: Annotated[ApplicationService, Depends(get_application_service)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    items, total = await service.list_by_job(job_id, tenant_id, page, page_size)
    pages = (total + page_size - 1) // page_size if total else 1
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("/job/{job_id}/leaderboard", response_model=LeaderboardResponse)
async def generate_leaderboard(
    job_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("application:*"))],
    service: Annotated[ApplicationService, Depends(get_application_service)],
):
    return await service.generate_leaderboard(job_id, tenant_id)
