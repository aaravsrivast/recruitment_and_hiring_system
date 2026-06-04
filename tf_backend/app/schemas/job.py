"""Job management schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.domain.enums import EmploymentType, JobStatus


class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=300)
    department: str = ""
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
    evaluation_criteria: dict = Field(default_factory=dict)


class JobUpdate(BaseModel):
    title: str | None = None
    department: str | None = None
    description: str | None = None
    responsibilities: list[str] | None = None
    required_skills: list[str] | None = None
    preferred_skills: list[str] | None = None
    experience: str | None = None
    salary_range: str | None = None
    location: str | None = None
    employment_type: EmploymentType | None = None
    status: JobStatus | None = None
    application_deadline: datetime | None = None
    evaluation_criteria: dict | None = None


class JobResponse(BaseModel):
    id: str
    tenant_id: str
    title: str
    department: str
    description: str
    responsibilities: list[str]
    required_skills: list[str]
    preferred_skills: list[str]
    experience: str
    salary_range: str
    location: str
    employment_type: EmploymentType
    status: JobStatus
    application_deadline: datetime | None
    evaluation_criteria: dict
    public_job_url: str | None = None
    application_url: str | None = None
    public_slug: str | None = None
    application_slug: str | None = None
    applicant_count: int = 0
    created_at: datetime
    updated_at: datetime


class PublicJobResponse(BaseModel):
    id: str
    title: str
    department: str
    description: str
    location: str
    employment_type: EmploymentType
    salary_range: str = ""
    required_skills: list[str] = Field(default_factory=list)
    responsibilities: list[str] = Field(default_factory=list)
    application_deadline: datetime | None
    application_url: str
    public_slug: str | None = None
    application_slug: str | None = None
