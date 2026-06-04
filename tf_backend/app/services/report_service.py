"""Human interview preparation report generator."""

import io
from datetime import datetime

from motor.motor_asyncio import AsyncIOMotorDatabase
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.ai.openai_client import structured_completion
from app.ai.prompts import HUMAN_INTERVIEW_BRIEF_PROMPT
from app.ai.structured_outputs import HumanInterviewBrief
from app.core.exceptions import NotFoundError
from app.repositories.application_repository import CandidateProfileRepository
from app.repositories.interview_repository import InterviewRepository
from app.repositories.job_repository import JobRepository
from app.services.storage_service import StorageService


class ReportService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.jobs = JobRepository(db)
        self.profiles = CandidateProfileRepository(db)
        self.interviews = InterviewRepository(db)
        self.storage = StorageService()

    async def generate_briefing_pdf(
        self,
        tenant_id: str,
        job_id: str,
        candidate_id: str,
        interview_id: str | None = None,
    ) -> tuple[bytes, str]:
        job = await self.jobs.find_by_id(job_id, tenant_id)
        profile = await self.profiles.find_by_id(candidate_id)
        if not job or not profile:
            raise NotFoundError("Job or candidate")

        interview_analysis = ""
        if interview_id:
            interview = await self.interviews.find_by_id(interview_id, tenant_id)
            if interview:
                interview_analysis = interview.evaluation_summary or ""

        prompt = HUMAN_INTERVIEW_BRIEF_PROMPT.format(
            candidate_name=profile.name,
            job_title=job.title,
            resume_highlights=str(profile.skills)[:1000],
            match_analysis="See application match details",
            interview_analysis=interview_analysis,
        )
        brief = await structured_completion(
            prompt, HumanInterviewBrief, tenant_id=tenant_id
        )

        pdf_bytes = self._render_pdf(brief, profile.name, job.title)
        key, url = await self.storage.upload(
            io.BytesIO(pdf_bytes),
            f"brief_{candidate_id}_{datetime.utcnow().strftime('%Y%m%d')}.pdf",
            "application/pdf",
            folder="reports",
        )
        return pdf_bytes, url

    def _render_pdf(
        self, brief: HumanInterviewBrief, candidate_name: str, job_title: str
    ) -> bytes:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        story = [
            Paragraph(f"<b>Interview Briefing: {candidate_name}</b>", styles["Title"]),
            Paragraph(f"Role: {job_title}", styles["Normal"]),
            Spacer(1, 12),
            Paragraph(f"<b>Summary</b><br/>{brief.candidate_summary}", styles["Normal"]),
            Paragraph(f"<b>Skill Assessment</b><br/>{brief.skill_assessment}", styles["Normal"]),
            Paragraph(f"<b>Strengths</b><br/>{', '.join(brief.strengths)}", styles["Normal"]),
            Paragraph(f"<b>Weaknesses</b><br/>{', '.join(brief.weaknesses)}", styles["Normal"]),
            Paragraph(f"<b>Red Flags</b><br/>{', '.join(brief.red_flags)}", styles["Normal"]),
            Spacer(1, 12),
            Paragraph("<b>Technical Questions</b>", styles["Heading2"]),
        ]
        for q in brief.technical_questions:
            story.append(Paragraph(f"• {q}", styles["Normal"]))
        story.append(Paragraph("<b>Advanced Follow-ups</b>", styles["Heading2"]))
        for q in brief.advanced_followup_questions:
            story.append(Paragraph(f"• {q}", styles["Normal"]))
        story.append(Paragraph("<b>Behavioral Questions</b>", styles["Heading2"]))
        for q in brief.behavioral_questions:
            story.append(Paragraph(f"• {q}", styles["Normal"]))
        doc.build(story)
        return buffer.getvalue()
