"""Application management schemas."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, EmailStr, Field

from app.domain.enums import ApplicationStatus
from app.schemas.matching import MatchResultResponse


class ApplicationSubmit(BaseModel):
    job_id: str = ""
    email: EmailStr
    full_name: str
    phone: str | None = None
    form_data: dict[str, Any] = Field(default_factory=dict)
    candidate_profile_id: str | None = None
    resume_file_id: str | None = None


class ApplicationResponse(BaseModel):
    id: str
    tenant_id: str
    job_id: str
    status: ApplicationStatus
    form_data: dict[str, Any]
    match_score: float | None
    rank: int | None
    created_at: datetime


class ApplicationDetailResponse(ApplicationResponse):
    match_details: MatchResultResponse | None = None
    candidate_profile_id: str | None = None


class LeaderboardEntry(BaseModel):
    rank: int
    application_id: str
    candidate_name: str
    match_score: float
    status: ApplicationStatus


class LeaderboardResponse(BaseModel):
    job_id: str
    generated_at: datetime
    entries: list[LeaderboardEntry]


class CandidateListItem(BaseModel):
    id: str
    job_id: str
    job_title: str
    full_name: str
    email: str | None = None
    location: str | None = None
    status: ApplicationStatus
    match_score: float | None = None
    rank: int | None = None
    created_at: datetime
