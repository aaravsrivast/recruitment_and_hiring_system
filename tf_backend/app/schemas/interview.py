"""Interview engine schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.domain.enums import InterviewStatus, QuestionType


class InterviewCreate(BaseModel):
    candidate_id: str
    job_id: str
    application_id: str | None = None
    scheduled_time: datetime | None = None


class InterviewQuestionResponse(BaseModel):
    id: str
    text: str
    question_type: QuestionType
    order: int


class InterviewResponse(BaseModel):
    id: str
    tenant_id: str
    candidate_id: str
    job_id: str
    scheduled_time: datetime | None
    interview_link: str | None
    status: InterviewStatus
    questions: list[InterviewQuestionResponse]
    final_score: float | None


class TranscriptSubmit(BaseModel):
    transcript: str
    answers: list[dict] = Field(default_factory=list)


class InterviewEvaluationResponse(BaseModel):
    interview_id: str
    scores: dict[str, float]
    final_score: float
    evaluation_summary: str
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
