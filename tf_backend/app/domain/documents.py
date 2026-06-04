"""MongoDB document models (domain layer)."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, EmailStr, Field

from app.domain.enums import (
    ApplicationStatus,
    EmploymentType,
    InterviewStatus,
    JobStatus,
    QuestionType,
    SubscriptionPlan,
    UserRole,
)


class PyObjectId(str):
    """String representation of MongoDB ObjectId."""


class TimestampMixin(BaseModel):
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class TenantDocument(TimestampMixin):
    id: str | None = None
    name: str
    slug: str
    subscription_plan: SubscriptionPlan = SubscriptionPlan.FREE
    recruiter_limit: int = 5
    active_recruiters: int = 0
    usage: dict[str, int] = Field(default_factory=dict)
    is_active: bool = True
    settings: dict[str, Any] = Field(default_factory=dict)


class UserDocument(TimestampMixin):
    id: str | None = None
    tenant_id: str | None = None
    email: EmailStr
    hashed_password: str
    full_name: str
    role: UserRole
    is_active: bool = True
    mfa_enabled: bool = False
    mfa_secret: str | None = None
    last_login: datetime | None = None


class SessionDocument(BaseModel):
    id: str | None = None
    user_id: str
    tenant_id: str | None
    refresh_token_jti: str
    user_agent: str | None = None
    ip_address: str | None = None
    expires_at: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)
    revoked: bool = False


class JobDocument(TimestampMixin):
    id: str | None = None
    tenant_id: str
    title: str
    department: str
    description: str
    responsibilities: list[str] = Field(default_factory=list)
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    experience: str = ""
    salary_range: str = ""
    location: str = ""
    employment_type: EmploymentType = EmploymentType.FULL_TIME
    status: JobStatus = JobStatus.DRAFT
    application_deadline: datetime | None = None
    evaluation_criteria: dict[str, Any] = Field(default_factory=dict)
    public_slug: str | None = None
    application_slug: str | None = None
    created_by: str | None = None


class EducationEntry(BaseModel):
    institution: str = ""
    degree: str = ""
    field: str = ""
    start_year: str | None = None
    end_year: str | None = None


class ExperienceEntry(BaseModel):
    company: str = ""
    title: str = ""
    start_date: str | None = None
    end_date: str | None = None
    description: str = ""


class ProjectEntry(BaseModel):
    name: str = ""
    description: str = ""
    technologies: list[str] = Field(default_factory=list)


class CandidateProfileDocument(TimestampMixin):
    id: str | None = None
    tenant_id: str | None = None
    user_id: str | None = None
    name: str = ""
    email: str = ""
    phone: str = ""
    education: list[EducationEntry] = Field(default_factory=list)
    experience: list[ExperienceEntry] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    projects: list[ProjectEntry] = Field(default_factory=list)
    linkedin: str | None = None
    github: str | None = None
    raw_text: str | None = None
    embedding: list[float] | None = None


class ApplicationDocument(TimestampMixin):
    id: str | None = None
    tenant_id: str
    job_id: str
    candidate_id: str | None = None
    candidate_profile_id: str | None = None
    resume_file_id: str | None = None
    status: ApplicationStatus = ApplicationStatus.SUBMITTED
    form_data: dict[str, Any] = Field(default_factory=dict)
    match_score: float | None = None
    match_details: dict[str, Any] = Field(default_factory=dict)
    rank: int | None = None


class InterviewQuestion(BaseModel):
    id: str
    text: str
    question_type: QuestionType
    order: int


class InterviewDocument(TimestampMixin):
    id: str | None = None
    tenant_id: str
    candidate_id: str
    job_id: str
    application_id: str | None = None
    scheduled_time: datetime | None = None
    interview_link: str | None = None
    status: InterviewStatus = InterviewStatus.SCHEDULED
    questions: list[InterviewQuestion] = Field(default_factory=list)
    transcript: str | None = None
    answers: list[dict[str, Any]] = Field(default_factory=list)
    scores: dict[str, float] = Field(default_factory=dict)
    final_score: float | None = None
    evaluation_summary: str | None = None


class RankingDocument(TimestampMixin):
    id: str | None = None
    tenant_id: str
    job_id: str
    candidate_id: str
    application_id: str
    resume_score: float = 0.0
    job_match_score: float = 0.0
    interview_score: float = 0.0
    weighted_score: float = 0.0
    rank: int = 0


class AuditLogDocument(BaseModel):
    id: str | None = None
    tenant_id: str | None
    user_id: str | None
    action: str
    resource_type: str
    resource_id: str | None
    details: dict[str, Any] = Field(default_factory=dict)
    ip_address: str | None = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class UsageMetricDocument(BaseModel):
    id: str | None = None
    tenant_id: str
    period: str
    jobs_created: int = 0
    applications_received: int = 0
    resumes_parsed: int = 0
    interviews_conducted: int = 0
    openai_tokens_used: int = 0
