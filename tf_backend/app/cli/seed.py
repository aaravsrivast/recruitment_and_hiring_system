"""Seed demo tenant, users, jobs, and applications. Run: python -m app.cli.seed"""

import asyncio
from datetime import datetime, timedelta, timezone

from app.core.security import hash_password
from app.db.mongodb import close_mongodb, connect_mongodb, get_database
from app.domain.documents import ApplicationDocument, JobDocument, TenantDocument, UserDocument
from app.domain.enums import (
    ApplicationStatus,
    EmploymentType,
    JobStatus,
    SubscriptionPlan,
    UserRole,
)
from app.repositories.application_repository import ApplicationRepository
from app.repositories.job_repository import JobRepository
from app.repositories.tenant_repository import TenantRepository
from app.repositories.user_repository import UserRepository

DEMO_PASSWORD = "DemoPassword123!"


async def seed() -> None:
    await connect_mongodb()
    db = get_database()
    tenants = TenantRepository(db)
    users = UserRepository(db)
    jobs = JobRepository(db)
    applications = ApplicationRepository(db)

    existing = await tenants.find_by_slug("acme")
    if existing:
        print("Demo data already seeded (tenant 'acme' exists). Skipping.")
        await close_mongodb()
        return

    tenant = await tenants.create(
        TenantDocument(
            name="Acme Corp",
            slug="acme",
            subscription_plan=SubscriptionPlan.ENTERPRISE,
            recruiter_limit=50,
            active_recruiters=1,
        )
    )
    tenant_id = tenant.id
    print(f"Created tenant: {tenant.name} ({tenant_id})")

    demo_users = [
        UserDocument(
            tenant_id=None,
            email="super@talentflow.ai",
            hashed_password=hash_password(DEMO_PASSWORD),
            full_name="Riley Stone",
            role=UserRole.SUPER_ADMIN,
        ),
        UserDocument(
            tenant_id=tenant_id,
            email="alex@acme.com",
            hashed_password=hash_password(DEMO_PASSWORD),
            full_name="Alex Morgan",
            role=UserRole.RECRUITER_ADMIN,
        ),
        UserDocument(
            tenant_id=tenant_id,
            email="ava@email.com",
            hashed_password=hash_password(DEMO_PASSWORD),
            full_name="Ava Chen",
            role=UserRole.CANDIDATE,
        ),
    ]
    for u in demo_users:
        created = await users.create(u)
        print(f"  User: {created.email} ({created.role})")

    deadline = datetime.now(timezone.utc) + timedelta(days=21)
    job_defs = [
        {
            "title": "Senior Frontend Engineer",
            "department": "Engineering",
            "public_slug": "senior-frontend-engineer",
            "application_slug": "apply-senior-frontend",
            "location": "Remote",
            "salary_range": "$120k — $160k",
            "skills": ["React", "TypeScript", "Next.js", "GraphQL", "Tailwind CSS"],
        },
        {
            "title": "Product Designer",
            "department": "Design",
            "public_slug": "product-designer",
            "application_slug": "apply-product-designer",
            "location": "New York",
            "salary_range": "$95k — $130k",
            "skills": ["Figma", "Design Systems", "User Research"],
        },
    ]
    created_jobs: list[JobDocument] = []
    recruiter = await users.find_by_email("alex@acme.com", tenant_id)
    for jd in job_defs:
        job = await jobs.create(
            JobDocument(
                tenant_id=tenant_id,
                title=jd["title"],
                department=jd["department"],
                description=(
                    f"We're hiring a {jd['title']} to join our {jd['department']} team. "
                    "You'll shape product experiences and collaborate across design and engineering."
                ),
                responsibilities=[
                    "Build and ship high-quality product features",
                    "Collaborate with cross-functional partners",
                    "Mentor teammates and improve engineering practices",
                ],
                required_skills=jd["skills"],
                location=jd["location"],
                salary_range=jd["salary_range"],
                employment_type=EmploymentType.FULL_TIME,
                status=JobStatus.PUBLISHED,
                application_deadline=deadline,
                public_slug=jd["public_slug"],
                application_slug=jd["application_slug"],
                created_by=recruiter.id if recruiter else None,
            )
        )
        created_jobs.append(job)
        print(f"  Job: {job.title} → /jobs/{job.public_slug}")

    app_defs = [
        ("Ava Chen", "ava@email.com", 0, ApplicationStatus.INTERVIEW_SCHEDULED, 94),
        ("Marcus Wright", "marcus@example.com", 0, ApplicationStatus.SHORTLISTED, 91),
        ("Priya Sharma", "priya@example.com", 1, ApplicationStatus.UNDER_REVIEW, 89),
        ("Diego Alvarez", "diego@example.com", 0, ApplicationStatus.UNDER_REVIEW, 87),
        ("Lin Park", "lin@example.com", 1, ApplicationStatus.SUBMITTED, 85),
    ]
    for name, email, job_idx, status, score in app_defs:
        job = created_jobs[job_idx]
        await applications.create(
            ApplicationDocument(
                tenant_id=tenant_id,
                job_id=job.id,
                status=status,
                form_data={
                    "full_name": name,
                    "email": email,
                    "location": "Remote",
                    "source": "career_page",
                },
                match_score=float(score),
            )
        )
        print(f"  Application: {name} → {job.title} ({score}%)")

    print("\nDemo credentials (password for all):", DEMO_PASSWORD)
    print("  super@talentflow.ai     → /super-admin")
    print("  alex@acme.com           → /recruiter")
    print("  ava@email.com           → /candidate")
    print("  Public job: http://localhost:5173/jobs/senior-frontend-engineer")
    await close_mongodb()


def main() -> None:
    asyncio.run(seed())


if __name__ == "__main__":
    main()
