"""Resume parsing schemas."""

from pydantic import BaseModel, Field

from app.domain.documents import (
    EducationEntry,
    ExperienceEntry,
    ProjectEntry,
)


class ParsedResumeResponse(BaseModel):
    profile_id: str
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
