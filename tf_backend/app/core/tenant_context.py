"""Tenant isolation context."""

from contextvars import ContextVar

_tenant_id: ContextVar[str | None] = ContextVar("tenant_id", default=None)
_user_id: ContextVar[str | None] = ContextVar("user_id", default=None)


def set_tenant_context(tenant_id: str | None, user_id: str | None = None) -> None:
    _tenant_id.set(tenant_id)
    _user_id.set(user_id)


def get_current_tenant_id() -> str | None:
    return _tenant_id.get()


def get_current_user_id() -> str | None:
    return _user_id.get()


def require_tenant_id() -> str:
    tid = get_current_tenant_id()
    if not tid:
        from app.core.exceptions import ForbiddenError

        raise ForbiddenError("Tenant context required")
    return tid
