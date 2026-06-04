"""FastAPI application entry point."""

from contextlib import asynccontextmanager

import structlog
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address

from app import __version__
from app.api.v1.router import api_router
from app.config import get_settings
from app.core.exceptions import AppException
from app.core.middleware import RequestLoggingMiddleware
from app.db.mongodb import close_mongodb, connect_mongodb
from app.db.redis_client import close_redis, connect_redis
from app.schemas.common import HealthResponse

settings = get_settings()
logger = structlog.get_logger()
limiter = Limiter(key_func=get_remote_address, default_limits=[f"{settings.rate_limit_per_minute}/minute"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_mongodb()
    try:
        await connect_redis()
    except Exception as e:
        logger.warning("redis_unavailable", error=str(e))
    logger.info("app_started", env=settings.app_env)
    yield
    await close_redis()
    await close_mongodb()
    logger.info("app_stopped")


app = FastAPI(
    title=settings.app_name,
    version=__version__,
    description="AI-powered Recruitment & Hiring Platform API",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(SlowAPIMiddleware)
app.add_middleware(RequestLoggingMiddleware)


@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.message, "details": exc.details},
    )


@app.get("/health", response_model=HealthResponse, tags=["Health"])
@limiter.limit("60/minute")
async def health(request: Request):
    mongo_status = "ok"
    redis_status = "ok"
    try:
        from app.db.mongodb import get_database

        await get_database().command("ping")
    except Exception:
        mongo_status = "error"
    try:
        from app.db.redis_client import get_redis

        await get_redis().ping()
    except Exception:
        redis_status = "error"
    return HealthResponse(
        version=__version__,
        mongodb=mongo_status,
        redis=redis_status,
    )


app.include_router(api_router, prefix=settings.api_v1_prefix)
