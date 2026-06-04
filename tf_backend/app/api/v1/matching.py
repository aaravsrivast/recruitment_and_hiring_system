from typing import Annotated

from fastapi import APIRouter, Depends

from app.dependencies import get_matching_service, get_tenant_id, require_permission
from app.schemas.matching import MatchRequest, MatchResultResponse
from app.services.matching_service import MatchingService

router = APIRouter()


@router.post("/score", response_model=MatchResultResponse)
async def score_match(
    data: MatchRequest,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("matching:*"))],
    service: Annotated[MatchingService, Depends(get_matching_service)],
):
    return await service.match(tenant_id, data)
