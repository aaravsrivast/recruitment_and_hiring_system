"""Analytics dashboard schemas."""

from pydantic import BaseModel, Field


class FunnelMetrics(BaseModel):
    jobs_posted: int = 0
    applications_received: int = 0
    resumes_parsed: int = 0
    interviews_scheduled: int = 0
    interviews_completed: int = 0
    offers_made: int = 0


class SourceMetrics(BaseModel):
    source: str
    count: int
    conversion_rate: float = 0.0


class TimeToHireMetrics(BaseModel):
    average_days: float = 0.0
    median_days: float = 0.0
    by_department: dict[str, float] = Field(default_factory=dict)


class DashboardResponse(BaseModel):
    funnel: FunnelMetrics
    sources: list[SourceMetrics]
    interview_conversion_rate: float = 0.0
    time_to_hire: TimeToHireMetrics
    candidate_quality_avg: float = 0.0
