from typing import Annotated

from fastapi import APIRouter, Depends

from app.dependencies import get_ranking_service, get_tenant_id, require_permission
from app.schemas.ranking import JobRankingResponse
from app.services.ranking_service import RankingService

router = APIRouter()


@router.post("/job/{job_id}", response_model=JobRankingResponse)
async def generate_ranking(
    job_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("ranking:*"))],
    service: Annotated[RankingService, Depends(get_ranking_service)],
):
    return await service.generate_job_ranking(job_id, tenant_id)
