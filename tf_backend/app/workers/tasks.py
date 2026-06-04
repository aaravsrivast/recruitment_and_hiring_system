"""Celery background tasks."""

import asyncio

from app.workers.celery_app import celery_app


def _run_async(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(name="tasks.parse_resume_async")
def parse_resume_async(content_b64: str, filename: str, tenant_id: str | None):
    import base64

    from app.db.mongodb import connect_mongodb, get_database
    from app.services.resume_service import ResumeService

    async def _run():
        await connect_mongodb()
        service = ResumeService(get_database())
        content = base64.b64decode(content_b64)
        return await service.parse_upload(content, filename, tenant_id)

    return _run_async(_run())


@celery_app.task(name="tasks.generate_leaderboard_async")
def generate_leaderboard_async(job_id: str, tenant_id: str):
    from app.db.mongodb import connect_mongodb, get_database
    from app.services.application_service import ApplicationService

    async def _run():
        await connect_mongodb()
        service = ApplicationService(get_database())
        return await service.generate_leaderboard(job_id, tenant_id)

    result = _run_async(_run())
    return result.model_dump() if hasattr(result, "model_dump") else result


@celery_app.task(name="tasks.generate_ranking_async")
def generate_ranking_async(job_id: str, tenant_id: str):
    from app.db.mongodb import connect_mongodb, get_database
    from app.services.ranking_service import RankingService

    async def _run():
        await connect_mongodb()
        service = RankingService(get_database())
        return await service.generate_job_ranking(job_id, tenant_id)

    result = _run_async(_run())
    return result.model_dump()


@celery_app.task(name="tasks.generate_briefing_async")
def generate_briefing_async(
    tenant_id: str, job_id: str, candidate_id: str, interview_id: str | None = None
):
    from app.db.mongodb import connect_mongodb, get_database
    from app.services.report_service import ReportService

    async def _run():
        await connect_mongodb()
        service = ReportService(get_database())
        _, url = await service.generate_briefing_pdf(
            tenant_id, job_id, candidate_id, interview_id
        )
        return {"url": url}

    return _run_async(_run())
