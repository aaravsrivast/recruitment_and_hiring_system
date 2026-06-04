from typing import Annotated

from fastapi import APIRouter, Depends, File, UploadFile

from app.dependencies import (
    CurrentUser,
    get_current_user,
    get_resume_service,
    get_tenant_id,
)
from app.schemas.resume import ParsedResumeResponse
from app.services.resume_service import ResumeService

router = APIRouter()


@router.post("/upload", response_model=ParsedResumeResponse)
async def upload_resume(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    service: Annotated[ResumeService, Depends(get_resume_service)],
    file: UploadFile = File(...),
):
    content = await file.read()
    return await service.parse_upload(
        content,
        file.filename or "resume.pdf",
        tenant_id=tenant_id,
        user_id=user.user_id,
    )


@router.post("/upload-and-store")
async def upload_and_store(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    tenant_id: Annotated[str, Depends(get_tenant_id)],
    service: Annotated[ResumeService, Depends(get_resume_service)],
    file: UploadFile = File(...),
):
    import io

    content = await file.read()
    key, parsed = await service.store_and_parse(
        io.BytesIO(content),
        file.filename or "resume.pdf",
        file.content_type or "application/octet-stream",
        tenant_id=tenant_id,
        user_id=user.user_id,
    )
    return {"storage_key": key, "profile": parsed}
