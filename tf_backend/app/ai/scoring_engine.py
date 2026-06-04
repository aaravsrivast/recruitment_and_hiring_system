"""AI job matching scoring engine."""

from app.ai.embeddings import cosine_sim, skill_overlap_score
from app.ai.openai_client import embed_texts, structured_completion
from app.ai.prompts import JOB_MATCHING_PROMPT
from app.ai.structured_outputs import MatchScoresOutput
from app.domain.documents import CandidateProfileDocument, JobDocument
from app.schemas.matching import MatchResultResponse, MatchScoreBreakdown


class ScoringEngine:
    """Combines embeddings, semantic similarity, NLP matching, and LLM scoring."""

    async def compute_match(
        self,
        job: JobDocument,
        profile: CandidateProfileDocument,
        tenant_id: str | None = None,
    ) -> MatchResultResponse:
        job_text = f"{job.title}\n{job.description}\nSkills: {', '.join(job.required_skills)}"
        profile_text = (
            f"{profile.name}\nSkills: {', '.join(profile.skills)}\n"
            f"Experience: {profile.experience}\nEducation: {profile.education}"
        )

        semantic_boost = 0.0
        try:
            vectors = await embed_texts([job_text, profile_text], tenant_id)
            semantic_boost = cosine_sim(vectors[0], vectors[1]) * 2
        except Exception:
            pass

        nlp_skill = skill_overlap_score(job.required_skills, profile.skills)

        prompt = JOB_MATCHING_PROMPT.format(
            job_title=job.title,
            job_description=job.description[:4000],
            required_skills=", ".join(job.required_skills),
            preferred_skills=", ".join(job.preferred_skills),
            experience=job.experience,
            candidate_name=profile.name,
            candidate_skills=", ".join(profile.skills),
            candidate_experience=str(profile.experience)[:2000],
            candidate_education=str(profile.education)[:1500],
            candidate_projects=str(profile.projects)[:1500],
        )

        try:
            llm_result = await structured_completion(
                prompt, MatchScoresOutput, tenant_id=tenant_id
            )
        except Exception:
            llm_result = MatchScoresOutput(
                skill_match=nlp_skill,
                experience_match=5.0,
                education_match=5.0,
                project_relevance=5.0,
                overall_match=(nlp_skill + 5 + 5 + 5) / 4,
                strengths=["Skill overlap detected"] if nlp_skill > 5 else [],
                weaknesses=["Limited automated analysis"],
                explanation="Fallback scoring used.",
            )

        overall = min(
            10.0,
            (llm_result.overall_match + semantic_boost + nlp_skill * 0.1) / 1.1,
        )

        breakdown = MatchScoreBreakdown(
            skill_match=round((llm_result.skill_match + nlp_skill) / 2, 1),
            experience_match=llm_result.experience_match,
            education_match=llm_result.education_match,
            project_relevance=llm_result.project_relevance,
            overall_match=round(overall, 1),
        )

        return MatchResultResponse(
            score=breakdown.overall_match,
            strengths=llm_result.strengths,
            weaknesses=llm_result.weaknesses,
            explanation=llm_result.explanation,
            breakdown=breakdown,
        )
