"""Candidate ranking schemas."""

from pydantic import BaseModel, Field


class WeightedRankingEntry(BaseModel):
    rank: int
    candidate_id: str
    application_id: str
    candidate_name: str
    resume_score: float
    job_match_score: float
    interview_score: float
    weighted_score: float = Field(ge=0, le=10)


class JobRankingResponse(BaseModel):
    job_id: str
    weights: dict[str, float]
    candidates: list[WeightedRankingEntry]
