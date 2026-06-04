# Recruitment & Hiring Platform — Backend (`tf_backend`)

Production-grade FastAPI backend for a multi-tenant AI recruitment SaaS.

## Tech Stack

- Python 3.12, FastAPI, Pydantic v2
- MongoDB (Motor async)
- Redis, Celery
- OpenAI + LangChain (structured outputs)
- JWT auth, RBAC, MFA
- S3-compatible storage (MinIO in dev)
- Docker Compose

## Architecture

```
app/
├── api/v1/          # HTTP routers
├── core/            # Security, RBAC, middleware, exceptions
├── domain/          # DDD documents & enums
├── schemas/         # API request/response models
├── repositories/    # Data access (repository pattern)
├── services/        # Business logic (service layer)
├── ai/              # NLP, embeddings, scoring, OpenAI client
├── workers/         # Celery tasks
└── db/              # MongoDB & Redis connections
```

## Quick Start

```bash
cd tf_backend
cp .env.example .env
# Set OPENAI_API_KEY and SECRET_KEY in .env

docker compose up -d
docker compose exec api python -m app.cli.seed
# API: http://localhost:8000/docs
```

### Local (without Docker)

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## API Modules

| Module | Prefix | Description |
|--------|--------|-------------|
| Auth | `/api/v1/auth` | JWT login, refresh, MFA, password reset |
| Tenants | `/api/v1/tenants` | Multi-tenant CRUD, usage tracking |
| Jobs | `/api/v1/jobs` | Job CRUD, public/application URLs |
| Resumes | `/api/v1/resumes` | PDF/DOCX parse pipeline |
| Matching | `/api/v1/matching` | AI job-candidate scoring |
| Applications | `/api/v1/applications` | Apply flow, leaderboard |
| Interviews | `/api/v1/interviews` | AI questions, transcript evaluation |
| Rankings | `/api/v1/rankings` | Weighted 40/30/30 ranking |
| Reports | `/api/v1/reports` | Human interview PDF briefings |
| Analytics | `/api/v1/analytics` | Hiring funnel dashboard |
| Public | `/api/v1/public` | Unauthenticated job apply links |

## Roles

- `super_admin` — cross-tenant management
- `recruiter_admin` — tenant job/applicant operations
- `candidate` — apply, interview join

## Background Jobs (Celery)

- `tasks.parse_resume_async`
- `tasks.generate_leaderboard_async`
- `tasks.generate_ranking_async`
- `tasks.generate_briefing_async`

## Frontend integration

The UI in `../tf_frontend/` calls this API via `VITE_API_BASE_URL` (default `http://localhost:8000/api/v1`).

- JWT auth: `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- Recruiter: jobs, applications, analytics dashboards
- Super admin: `GET /api/v1/tenants`
- Public: `GET /api/v1/public/jobs/{slug}`, apply via `POST /api/v1/public/apply/{slug}`

Set `FRONTEND_BASE_URL=http://localhost:5173` so job share links point at the UI.
