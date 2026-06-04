# Recruitment & Hiring Platform

AI-powered multi-tenant recruitment SaaS.

## Repository Layout

| Directory | Purpose |
|-----------|---------|
| `tf_backend/` | FastAPI backend (Python 3.12) — **this repo's primary deliverable** |
| `tf_frontend/` | Lovable frontend export (connect to backend API) |

## Getting Started

### Backend

See [tf_backend/README.md](tf_backend/README.md) for API setup, Docker, and documentation.

```bash
cd tf_backend
cp .env.example .env
docker compose up -d
docker compose exec api python -m app.cli.seed
open http://localhost:8000/docs
```

### Frontend

```bash
cd tf_frontend
cp .env.example .env
bun install
bun run dev
# App: http://localhost:5173
```

### Demo logins (after seed)

| Email | Password | Dashboard |
|-------|----------|-----------|
| `super@talentflow.ai` | `DemoPassword123!` | `/super-admin` |
| `alex@acme.com` | `DemoPassword123!` | `/recruiter` |
| `ava@email.com` | `DemoPassword123!` | `/candidate` |

Public job page: http://localhost:5173/jobs/senior-frontend-engineer

Set `VITE_API_BASE_URL=http://localhost:8000/api/v1` in `tf_frontend/.env` and `ALLOWED_ORIGINS` / `FRONTEND_BASE_URL` in `tf_backend/.env`.
