"""Resume parsing pipeline service."""

import io

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.ai.nlp_processor import chunk_text, clean_text, extract_entities_heuristic
from app.ai.openai_client import embed_texts, structured_completion
from app.ai.prompts import RESUME_EXTRACTION_PROMPT
from app.ai.resume_extractor import extract_resume_text
from app.ai.structured_outputs import ExtractedResume
from app.domain.documents import (
    CandidateProfileDocument,
    EducationEntry,
    ExperienceEntry,
    ProjectEntry,
)
from app.repositories.application_repository import CandidateProfileRepository
from app.schemas.resume import ParsedResumeResponse
from app.services.storage_service import StorageService
from app.services.tenant_service import TenantService


class ResumeService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.profiles = CandidateProfileRepository(db)
        self.storage = StorageService()
        self.tenant_service = TenantService(db)

    async def parse_upload(
        self,
        content: bytes,
        filename: str,
        tenant_id: str | None = None,
        user_id: str | None = None,
    ) -> ParsedResumeResponse:
        raw_text = extract_resume_text(content, filename)
        cleaned = clean_text(raw_text)
        nlp_hints = extract_entities_heuristic(cleaned)
        chunked = chunk_text(cleaned)

        prompt = RESUME_EXTRACTION_PROMPT.format(resume_text=chunked)
        extracted = await structured_completion(
            prompt, ExtractedResume, tenant_id=tenant_id
        )

        if not extracted.email and nlp_hints.get("email"):
            extracted.email = nlp_hints["email"]
        if not extracted.phone and nlp_hints.get("phone"):
            extracted.phone = nlp_hints["phone"]
        if not extracted.linkedin:
            extracted.linkedin = nlp_hints.get("linkedin")
        if not extracted.github:
            extracted.github = nlp_hints.get("github")
        if not extracted.skills and nlp_hints.get("skills_hint"):
            extracted.skills = nlp_hints["skills_hint"]

        embedding = None
        try:
            vectors = await embed_texts([chunked[:8000]], tenant_id)
            embedding = vectors[0]
        except Exception:
            pass

        profile = CandidateProfileDocument(
            tenant_id=tenant_id,
            user_id=user_id,
            name=extracted.name,
            email=extracted.email,
            phone=extracted.phone,
            education=[EducationEntry(**e) for e in extracted.education if isinstance(e, dict)],
            experience=[ExperienceEntry(**e) for e in extracted.experience if isinstance(e, dict)],
            skills=extracted.skills,
            certifications=extracted.certifications,
            projects=[ProjectEntry(**p) for p in extracted.projects if isinstance(p, dict)],
            linkedin=extracted.linkedin,
            github=extracted.github,
            raw_text=cleaned,
            embedding=embedding,
        )
        created = await self.profiles.create(profile)

        if tenant_id:
            await self.tenant_service.track_usage(tenant_id, "resumes_parsed")

        return ParsedResumeResponse(
            profile_id=created.id,
            name=created.name,
            email=created.email,
            phone=created.phone,
            education=created.education,
            experience=created.experience,
            skills=created.skills,
            certifications=created.certifications,
            projects=created.projects,
            linkedin=created.linkedin,
            github=created.github,
        )

    async def store_and_parse(
        self,
        file_obj: io.BytesIO,
        filename: str,
        content_type: str,
        tenant_id: str | None = None,
        user_id: str | None = None,
    ) -> tuple[str, ParsedResumeResponse]:
        key, _url = await self.storage.upload(file_obj, filename, content_type)
        content = file_obj.getvalue() if hasattr(file_obj, "getvalue") else await self.storage.download(key)
        parsed = await self.parse_upload(content, filename, tenant_id, user_id)
        return key, parsed
