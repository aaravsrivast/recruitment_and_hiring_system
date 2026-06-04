from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.dependencies import (
    CurrentUser,
    get_current_user,
    get_tenant_id,
    get_tenant_service,
    require_roles,
)
from app.domain.enums import UserRole
from app.schemas.common import PaginatedResponse
from app.schemas.tenant import TenantCreate, TenantResponse, TenantUpdate, UsageResponse
from app.services.tenant_service import TenantService

router = APIRouter()


@router.get("", response_model=PaginatedResponse[TenantResponse])
async def list_tenants(
    _: Annotated[CurrentUser, Depends(require_roles(UserRole.SUPER_ADMIN))],
    service: Annotated[TenantService, Depends(get_tenant_service)],
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
):
    items, total = await service.list_tenants(page, page_size)
    pages = (total + page_size - 1) // page_size if total else 1
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("", response_model=TenantResponse)
async def create_tenant(
    data: TenantCreate,
    _: Annotated[CurrentUser, Depends(require_roles(UserRole.SUPER_ADMIN))],
    service: Annotated[TenantService, Depends(get_tenant_service)],
):
    return await service.create(data)


@router.get("/{tenant_id}", response_model=TenantResponse)
async def get_tenant(
    tenant_id: str,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    service: Annotated[TenantService, Depends(get_tenant_service)],
):
    if user.role != UserRole.SUPER_ADMIN and user.tenant_id != tenant_id:
        from app.core.exceptions import ForbiddenError

        raise ForbiddenError()
    return await service.get(tenant_id)


@router.put("/{tenant_id}", response_model=TenantResponse)
async def update_tenant(
    tenant_id: str,
    data: TenantUpdate,
    _: Annotated[CurrentUser, Depends(require_roles(UserRole.SUPER_ADMIN))],
    service: Annotated[TenantService, Depends(get_tenant_service)],
):
    return await service.update(tenant_id, data)


@router.delete("/{tenant_id}")
async def delete_tenant(
    tenant_id: str,
    _: Annotated[CurrentUser, Depends(require_roles(UserRole.SUPER_ADMIN))],
    service: Annotated[TenantService, Depends(get_tenant_service)],
):
    await service.delete(tenant_id)
    return {"message": "Tenant deleted"}


@router.get("/{tenant_id}/usage", response_model=UsageResponse)
async def tenant_usage(
    tenant_id: str,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    service: Annotated[TenantService, Depends(get_tenant_service)],
):
    if user.role != UserRole.SUPER_ADMIN and user.tenant_id != tenant_id:
        from app.core.exceptions import ForbiddenError

        raise ForbiddenError()
    return await service.get_usage(tenant_id)
