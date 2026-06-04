"""AI interview engine service."""

import secrets
from uuid import uuid4

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.ai.openai_client import structured_completion
from app.ai.prompts import INTERVIEW_EVALUATION_PROMPT, INTERVIEW_QUESTIONS_PROMPT
from app.ai.structured_outputs import InterviewEvalOutput, InterviewQuestionsOutput
from app.config import get_settings
from app.core.exceptions import NotFoundError
from app.domain.documents import InterviewDocument, InterviewQuestion
from app.domain.enums import InterviewStatus
from app.repositories.application_repository import CandidateProfileRepository
from app.repositories.interview_repository import InterviewRepository
from app.repositories.job_repository import JobRepository
from app.schemas.interview import (
    InterviewCreate,
    InterviewEvaluationResponse,
    InterviewQuestionResponse,
    InterviewResponse,
    TranscriptSubmit,
)

settings = get_settings()


class InterviewService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.interviews = InterviewRepository(db)
        self.jobs = JobRepository(db)
        self.profiles = CandidateProfileRepository(db)

    async def create_session(
        self, tenant_id: str, data: InterviewCreate
    ) -> InterviewResponse:
        job = await self.jobs.find_by_id(data.job_id, tenant_id)
        if not job:
            raise NotFoundError("Job", data.job_id)
        profile = await self.profiles.find_by_id(data.candidate_id)
        if not profile:
            raise NotFoundError("Candidate", data.candidate_id)

        prompt = INTERVIEW_QUESTIONS_PROMPT.format(
            job_title=job.title,
            job_description=job.description[:3000],
            candidate_skills=", ".join(profile.skills),
            candidate_experience=str(profile.experience)[:2000],
            resume_summary=(profile.raw_text or "")[:2000],
        )
        generated = await structured_completion(
            prompt, InterviewQuestionsOutput, tenant_id=tenant_id
        )

        questions = [
            InterviewQuestion(
                id=str(uuid4()),
                text=q.text,
                question_type=q.question_type,
                order=q.order,
            )
            for q in generated.questions[:15]
        ]

        link_token = secrets.token_urlsafe(16)
        interview_link = f"{settings.public_base_url}/api/v1/interviews/join/{link_token}"

        interview = InterviewDocument(
            tenant_id=tenant_id,
            candidate_id=data.candidate_id,
            job_id=data.job_id,
            application_id=data.application_id,
            scheduled_time=data.scheduled_time,
            interview_link=interview_link,
            status=InterviewStatus.SCHEDULED,
            questions=questions,
        )
        created = await self.interviews.create(interview)
        return self._to_response(created)

    async def submit_transcript(
        self, interview_id: str, tenant_id: str, data: TranscriptSubmit
    ) -> InterviewEvaluationResponse:
        interview = await self.interviews.find_by_id(interview_id, tenant_id)
        if not interview:
            raise NotFoundError("Interview", interview_id)

        job = await self.jobs.find_by_id(interview.job_id, tenant_id)
        prompt = INTERVIEW_EVALUATION_PROMPT.format(
            job_title=job.title if job else "",
            questions=[q.model_dump() for q in interview.questions],
            transcript=data.transcript,
            answers=data.answers,
        )
        evaluation = await structured_completion(
            prompt, InterviewEvalOutput, tenant_id=tenant_id
        )

        scores = {
            "communication": evaluation.communication,
            "technical_knowledge": evaluation.technical_knowledge,
            "problem_solving": evaluation.problem_solving,
            "confidence": evaluation.confidence,
            "role_fit": evaluation.role_fit,
        }

        await self.interviews.update(
            interview_id,
            {
                "transcript": data.transcript,
                "answers": data.answers,
                "scores": scores,
                "final_score": evaluation.final_score,
                "evaluation_summary": evaluation.evaluation_summary,
                "status": InterviewStatus.COMPLETED.value,
            },
            tenant_id,
        )

        return InterviewEvaluationResponse(
            interview_id=interview_id,
            scores=scores,
            final_score=evaluation.final_score,
            evaluation_summary=evaluation.evaluation_summary,
            strengths=evaluation.strengths,
            weaknesses=evaluation.weaknesses,
        )

    async def get(self, interview_id: str, tenant_id: str) -> InterviewResponse:
        interview = await self.interviews.find_by_id(interview_id, tenant_id)
        if not interview:
            raise NotFoundError("Interview", interview_id)
        return self._to_response(interview)

    def _to_response(self, i: InterviewDocument) -> InterviewResponse:
        return InterviewResponse(
            id=i.id,
            tenant_id=i.tenant_id,
            candidate_id=i.candidate_id,
            job_id=i.job_id,
            scheduled_time=i.scheduled_time,
            interview_link=i.interview_link,
            status=i.status,
            questions=[
                InterviewQuestionResponse(
                    id=q.id,
                    text=q.text,
                    question_type=q.question_type,
                    order=q.order,
                )
                for q in i.questions
            ],
            final_score=i.final_score,
        )
