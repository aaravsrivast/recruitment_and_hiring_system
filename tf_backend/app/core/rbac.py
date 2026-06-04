"""Role-based access control."""

from app.domain.enums import UserRole

ROLE_PERMISSIONS: dict[UserRole, set[str]] = {
    UserRole.SUPER_ADMIN: {
        "tenant:*",
        "user:*",
        "job:*",
        "application:*",
        "interview:*",
        "analytics:*",
        "audit:*",
    },
    UserRole.RECRUITER_ADMIN: {
        "job:*",
        "application:*",
        "interview:*",
        "resume:parse",
        "matching:*",
        "ranking:*",
        "report:*",
        "analytics:read",
    },
    UserRole.CANDIDATE: {
        "application:create",
        "application:read_own",
        "interview:join",
        "profile:read_own",
        "profile:update_own",
    },
}


def has_permission(role: UserRole, permission: str) -> bool:
    perms = ROLE_PERMISSIONS.get(role, set())
    if permission in perms:
        return True
    resource = permission.split(":")[0]
    return f"{resource}:*" in perms


def require_roles(*roles: UserRole):
    """Decorator helper — used in dependencies."""

    def check(user_role: UserRole) -> bool:
        return user_role in roles

    return check
