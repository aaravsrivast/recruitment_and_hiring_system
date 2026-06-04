"""Prompt engineering layer."""

RESUME_EXTRACTION_PROMPT = """Extract structured candidate information from this resume text.

Resume text:
{resume_text}

Extract all available fields accurately. Use empty strings or empty lists when information is missing."""

JOB_MATCHING_PROMPT = """Score how well this candidate matches the job.

Job Title: {job_title}
Job Description: {job_description}
Required Skills: {required_skills}
Preferred Skills: {preferred_skills}
Experience Required: {experience}

Candidate Profile:
Name: {candidate_name}
Skills: {candidate_skills}
Experience: {candidate_experience}
Education: {candidate_education}
Projects: {candidate_projects}

Provide scores 0-10 for skill_match, experience_match, education_match, project_relevance, and overall_match.
Include strengths, weaknesses, and a clear explanation."""

INTERVIEW_QUESTIONS_PROMPT = """Generate exactly 15 interview questions for this candidate and role.

Job: {job_title} — {job_description}
Candidate Skills: {candidate_skills}
Candidate Experience: {candidate_experience}
Resume Summary: {resume_summary}

Mix question types: technical, behavioral, situational, experience_based.
Order from warm-up to advanced."""

INTERVIEW_EVALUATION_PROMPT = """Evaluate this AI interview transcript.

Job: {job_title}
Questions and expected areas: {questions}
Transcript: {transcript}
Candidate Answers: {answers}

Score 0-10 for: communication, technical_knowledge, problem_solving, confidence, role_fit.
Provide final_score (weighted average), evaluation_summary, strengths, weaknesses."""

HUMAN_INTERVIEW_BRIEF_PROMPT = """Create a human interview briefing document.

Candidate: {candidate_name}
Job: {job_title}
Resume Highlights: {resume_highlights}
AI Match Analysis: {match_analysis}
AI Interview Analysis: {interview_analysis}

Include: candidate_summary, skill_assessment, strengths, weaknesses, red_flags,
technical_questions (5), advanced_followups (5), behavioral_questions (5)."""
