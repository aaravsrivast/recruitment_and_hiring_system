"""Tenant management schemas."""

from pydantic import BaseModel, Field

from app.domain.enums import SubscriptionPlan


class TenantCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=100, pattern=r"^[a-z0-9-]+$")
    subscription_plan: SubscriptionPlan = SubscriptionPlan.FREE
    recruiter_limit: int = Field(default=5, ge=1, le=1000)


class TenantUpdate(BaseModel):
    name: str | None = None
    subscription_plan: SubscriptionPlan | None = None
    recruiter_limit: int | None = Field(default=None, ge=1, le=1000)
    is_active: bool | None = None
    settings: dict | None = None


class TenantResponse(BaseModel):
    id: str
    name: str
    slug: str
    subscription_plan: SubscriptionPlan
    recruiter_limit: int
    active_recruiters: int
    usage: dict[str, int]
    is_active: bool


class UsageResponse(BaseModel):
    tenant_id: str
    period: str
    jobs_created: int
    applications_received: int
    resumes_parsed: int
    interviews_conducted: int
    openai_tokens_used: int
