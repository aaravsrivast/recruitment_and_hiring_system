from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.dependencies import get_report_service, get_tenant_id, require_permission
from app.services.report_service import ReportService

router = APIRouter()


@router.get("/briefing/{job_id}/{candidate_id}")
async def download_briefing_pdf(
    job_id: str,
    candidate_id: str,
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    _: Annotated[object, Depends(require_permission("report:*"))],
    service: Annotated[ReportService, Depends(get_report_service)],
    interview_id: str | None = None,
):
    pdf_bytes, _url = await service.generate_briefing_pdf(
        tenant_id, job_id, candidate_id, interview_id
    )
    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=briefing_{candidate_id}.pdf"
        },
    )
