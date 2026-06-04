"""Pydantic models for OpenAI structured outputs."""

from pydantic import BaseModel, Field

from app.domain.enums import QuestionType


class ExtractedResume(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    education: list[dict] = Field(default_factory=list)
    experience: list[dict] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    projects: list[dict] = Field(default_factory=list)
    linkedin: str | None = None
    github: str | None = None


class MatchScoresOutput(BaseModel):
    skill_match: float = Field(ge=0, le=10)
    experience_match: float = Field(ge=0, le=10)
    education_match: float = Field(ge=0, le=10)
    project_relevance: float = Field(ge=0, le=10)
    overall_match: float = Field(ge=0, le=10)
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    explanation: str = ""


class GeneratedQuestion(BaseModel):
    text: str
    question_type: QuestionType
    order: int


class InterviewQuestionsOutput(BaseModel):
    questions: list[GeneratedQuestion]


class InterviewEvalOutput(BaseModel):
    communication: float = Field(ge=0, le=10)
    technical_knowledge: float = Field(ge=0, le=10)
    problem_solving: float = Field(ge=0, le=10)
    confidence: float = Field(ge=0, le=10)
    role_fit: float = Field(ge=0, le=10)
    final_score: float = Field(ge=0, le=10)
    evaluation_summary: str = ""
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)


class HumanInterviewBrief(BaseModel):
    candidate_summary: str = ""
    resume_highlights: list[str] = Field(default_factory=list)
    skill_assessment: str = ""
    ai_interview_analysis: str = ""
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    red_flags: list[str] = Field(default_factory=list)
    technical_questions: list[str] = Field(default_factory=list)
    advanced_followup_questions: list[str] = Field(default_factory=list)
    behavioral_questions: list[str] = Field(default_factory=list)
