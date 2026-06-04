"""API v1 router aggregation."""

from fastapi import APIRouter

from app.api.v1 import (
    analytics,
    applications,
    audit,
    auth,
    interviews,
    jobs,
    matching,
    public,
    rankings,
    reports,
    resumes,
    tenants,
)

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(tenants.router, prefix="/tenants", tags=["Tenant Management"])
api_router.include_router(jobs.router, prefix="/jobs", tags=["Job Management"])
api_router.include_router(resumes.router, prefix="/resumes", tags=["Resume Parsing"])
api_router.include_router(matching.router, prefix="/matching", tags=["AI Job Matching"])
api_router.include_router(applications.router, prefix="/applications", tags=["Applications"])
api_router.include_router(interviews.router, prefix="/interviews", tags=["AI Interviews"])
api_router.include_router(rankings.router, prefix="/rankings", tags=["Candidate Ranking"])
api_router.include_router(reports.router, prefix="/reports", tags=["Human Interview Prep"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
api_router.include_router(public.router, prefix="/public", tags=["Public"])
api_router.include_router(audit.router, prefix="/audit", tags=["Audit & Security"])
