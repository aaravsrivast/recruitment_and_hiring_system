"""FastAPI dependency injection."""

from typing import Annotated

from fastapi import Depends, Header, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.rbac import has_permission
from app.core.security import decode_token
from app.core.tenant_context import set_tenant_context
from app.db.mongodb import get_database
from app.domain.enums import UserRole
from app.services.analytics_service import AnalyticsService
from app.services.application_service import ApplicationService
from app.services.audit_service import AuditService
from app.services.auth_service import AuthService
from app.services.interview_service import InterviewService
from app.services.job_service import JobService
from app.services.matching_service import MatchingService
from app.services.ranking_service import RankingService
from app.services.report_service import ReportService
from app.services.resume_service import ResumeService
from app.services.tenant_service import TenantService

security = HTTPBearer(auto_error=False)


class CurrentUser:
    def __init__(self, user_id: str, role: UserRole, tenant_id: str | None):
        self.user_id = user_id
        self.role = role
        self.tenant_id = tenant_id


async def get_db() -> AsyncIOMotorDatabase:
    return get_database()


async def get_current_user_optional(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security)],
) -> CurrentUser | None:
    if not credentials:
        return None
    payload = decode_token(credentials.credentials)
    if payload.get("type") != "access":
        raise UnauthorizedError("Invalid access token")
    role = UserRole(payload["role"])
    user = CurrentUser(
        user_id=payload["sub"],
        role=role,
        tenant_id=payload.get("tenant_id"),
    )
    set_tenant_context(user.tenant_id, user.user_id)
    return user


async def get_current_user(
    user: Annotated[CurrentUser | None, Depends(get_current_user_optional)],
) -> CurrentUser:
    if not user:
        raise UnauthorizedError("Authentication required")
    return user


def require_permission(permission: str):
    async def checker(user: Annotated[CurrentUser, Depends(get_current_user)]) -> CurrentUser:
        if not has_permission(user.role, permission):
            raise ForbiddenError(f"Missing permission: {permission}")
        return user

    return checker


def require_roles(*roles: UserRole):
    async def checker(user: Annotated[CurrentUser, Depends(get_current_user)]) -> CurrentUser:
        if user.role not in roles:
            raise ForbiddenError("Insufficient role")
        return user

    return checker


async def get_tenant_id(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    x_tenant_id: Annotated[str | None, Header()] = None,
) -> str:
    if user.role == UserRole.SUPER_ADMIN and x_tenant_id:
        return x_tenant_id
    if user.tenant_id:
        return user.tenant_id
    raise ForbiddenError("Tenant context required")


# Service factories
def get_auth_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> AuthService:
    return AuthService(db)


def get_tenant_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> TenantService:
    return TenantService(db)


def get_job_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> JobService:
    return JobService(db)


def get_resume_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> ResumeService:
    return ResumeService(db)


def get_matching_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> MatchingService:
    return MatchingService(db)


def get_application_service(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)],
) -> ApplicationService:
    return ApplicationService(db)


def get_interview_service(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)],
) -> InterviewService:
    return InterviewService(db)


def get_ranking_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> RankingService:
    return RankingService(db)


def get_report_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> ReportService:
    return ReportService(db)


def get_analytics_service(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)],
) -> AnalyticsService:
    return AnalyticsService(db)


def get_audit_service(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> AuditService:
    return AuditService(db)
