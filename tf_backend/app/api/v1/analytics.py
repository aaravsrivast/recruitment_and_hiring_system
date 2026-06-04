from typing import Annotated

from fastapi import APIRouter, Depends

from app.dependencies import get_analytics_service, get_tenant_id, require_permission
from app.schemas.analytics import DashboardResponse
from app.services.analytics_service import AnalyticsService

router = APIRouter()


@router.get("/dashboard", response_model=DashboardResponse)
async def dashboard(
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("analytics:read"))],
    service: Annotated[AnalyticsService, Depends(get_analytics_service)],
):
    return await service.get_dashboard(tenant_id)
