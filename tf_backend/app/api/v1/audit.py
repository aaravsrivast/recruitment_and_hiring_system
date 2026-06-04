from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.dependencies import get_audit_service, get_tenant_id, require_roles
from app.domain.enums import UserRole
from app.services.audit_service import AuditService

router = APIRouter()


@router.get("/logs")
async def list_audit_logs(
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.RECRUITER_ADMIN))],
    service: Annotated[AuditService, Depends(get_audit_service)],
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
):
    items, total = await service.repo.list(
        tenant_id=tenant_id,
        skip=(page - 1) * page_size,
        limit=page_size,
        sort=[("created_at", -1)],
    )
    return {
        "items": [i.model_dump() for i in items],
        "total": total,
        "page": page,
        "page_size": page_size,
    }
