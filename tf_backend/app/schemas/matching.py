"""Job matching schemas."""

from pydantic import BaseModel, Field


class MatchScoreBreakdown(BaseModel):
    skill_match: float = Field(ge=0, le=10)
    experience_match: float = Field(ge=0, le=10)
    education_match: float = Field(ge=0, le=10)
    project_relevance: float = Field(ge=0, le=10)
    overall_match: float = Field(ge=0, le=10)


class MatchResultResponse(BaseModel):
    score: float = Field(ge=0, le=10)
    rank: int | None = None
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    explanation: str = ""
    breakdown: MatchScoreBreakdown


class MatchRequest(BaseModel):
    job_id: str
    candidate_profile_id: str
