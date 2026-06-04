"""NLP preprocessing for resume text."""

import re
from typing import Any


SKILL_PATTERNS = re.compile(
    r"\b(python|java|javascript|typescript|react|node\.?js|sql|mongodb|"
    r"aws|docker|kubernetes|fastapi|machine learning|nlp|tensorflow|pytorch)\b",
    re.IGNORECASE,
)


def clean_text(text: str) -> str:
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"[^\w\s@.,+\-()/|#]", " ", text)
    return text.strip()


def extract_entities_heuristic(text: str) -> dict[str, Any]:
    """Lightweight NLP entity extraction before LLM pass."""
    emails = re.findall(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
    phones = re.findall(r"\+?[\d\s\-().]{10,}", text)
    linkedin = re.search(r"linkedin\.com/in/[\w-]+", text, re.I)
    github = re.search(r"github\.com/[\w-]+", text, re.I)
    skills = list({m.group(0).lower() for m in SKILL_PATTERNS.finditer(text)})

    return {
        "email": emails[0] if emails else "",
        "phone": phones[0].strip() if phones else "",
        "linkedin": linkedin.group(0) if linkedin else None,
        "github": github.group(0) if github else None,
        "skills_hint": skills,
    }


def chunk_text(text: str, max_chars: int = 12000) -> str:
    if len(text) <= max_chars:
        return text
    return text[:max_chars] + "\n...[truncated]"
