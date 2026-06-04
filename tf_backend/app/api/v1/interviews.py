from typing import Annotated

from fastapi import APIRouter, Depends

from app.dependencies import (
    get_interview_service,
    get_tenant_id,
    require_permission,
)
from app.schemas.interview import (
    InterviewCreate,
    InterviewEvaluationResponse,
    InterviewResponse,
    TranscriptSubmit,
)
from app.services.interview_service import InterviewService

router = APIRouter()


@router.post("", response_model=InterviewResponse)
async def create_interview(
    data: InterviewCreate,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("interview:*"))],
    service: Annotated[InterviewService, Depends(get_interview_service)],
):
    return await service.create_session(tenant_id, data)


@router.get("/{interview_id}", response_model=InterviewResponse)
async def get_interview(
    interview_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("interview:*"))],
    service: Annotated[InterviewService, Depends(get_interview_service)],
):
    return await service.get(interview_id, tenant_id)


@router.post("/{interview_id}/transcript", response_model=InterviewEvaluationResponse)
async def submit_transcript(
    interview_id: str,
    data: TranscriptSubmit,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("interview:*"))],
    service: Annotated[InterviewService, Depends(get_interview_service)],
):
    return await service.submit_transcript(interview_id, tenant_id, data)
