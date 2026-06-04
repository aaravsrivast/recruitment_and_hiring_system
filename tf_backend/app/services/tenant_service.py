from datetime import datetime

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.exceptions import ConflictError, NotFoundError
from app.domain.documents import TenantDocument
from app.domain.enums import SubscriptionPlan
from app.repositories.tenant_repository import TenantRepository, UsageRepository
from app.schemas.tenant import TenantCreate, TenantResponse, TenantUpdate, UsageResponse

PLAN_LIMITS = {
    SubscriptionPlan.FREE: 2,
    SubscriptionPlan.STARTER: 10,
    SubscriptionPlan.PROFESSIONAL: 50,
    SubscriptionPlan.ENTERPRISE: 1000,
}


class TenantService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.tenants = TenantRepository(db)
        self.usage = UsageRepository(db)

    async def create(self, data: TenantCreate) -> TenantResponse:
        if await self.tenants.find_by_slug(data.slug):
            raise ConflictError(f"Tenant slug '{data.slug}' already exists")
        limit = data.recruiter_limit or PLAN_LIMITS.get(data.subscription_plan, 5)
        tenant = TenantDocument(
            name=data.name,
            slug=data.slug,
            subscription_plan=data.subscription_plan,
            recruiter_limit=limit,
        )
        created = await self.tenants.create(tenant)
        return self._to_response(created)

    async def list_tenants(
        self, page: int = 1, page_size: int = 20
    ) -> tuple[list[TenantResponse], int]:
        items, total = await self.tenants.list(
            tenant_id=None,
            skip=(page - 1) * page_size,
            limit=page_size,
            sort=[("created_at", -1)],
        )
        responses = []
        for tenant in items:
            jobs_count = await self.tenants.collection.database.jobs.count_documents(
                {"tenant_id": tenant.id}
            )
            users_count = await self.tenants.collection.database.users.count_documents(
                {"tenant_id": tenant.id}
            )
            resp = self._to_response(tenant)
            resp.usage = {
                **resp.usage,
                "jobs": jobs_count,
                "users": users_count,
            }
            responses.append(resp)
        return responses, total

    async def get(self, tenant_id: str) -> TenantResponse:
        tenant = await self.tenants.find_by_id(tenant_id)
        if not tenant:
            raise NotFoundError("Tenant", tenant_id)
        return self._to_response(tenant)

    async def update(self, tenant_id: str, data: TenantUpdate) -> TenantResponse:
        updates = data.model_dump(exclude_unset=True)
        updated = await self.tenants.update(tenant_id, updates)
        if not updated:
            raise NotFoundError("Tenant", tenant_id)
        return self._to_response(updated)

    async def delete(self, tenant_id: str) -> None:
        ok = await self.tenants.delete(tenant_id)
        if not ok:
            raise NotFoundError("Tenant", tenant_id)

    async def get_usage(self, tenant_id: str) -> UsageResponse:
        period = datetime.utcnow().strftime("%Y-%m")
        doc = await self.usage.collection.find_one(
            {"tenant_id": tenant_id, "period": period}
        )
        if not doc:
            return UsageResponse(
                tenant_id=tenant_id,
                period=period,
                jobs_created=0,
                applications_received=0,
                resumes_parsed=0,
                interviews_conducted=0,
                openai_tokens_used=0,
            )
        doc["id"] = str(doc.pop("_id", ""))
        return UsageResponse(**{k: doc.get(k, 0) for k in UsageResponse.model_fields})

    async def track_usage(self, tenant_id: str, metric: str, amount: int = 1) -> None:
        period = datetime.utcnow().strftime("%Y-%m")
        await self.usage.increment(tenant_id, period, metric, amount)

    async def check_recruiter_limit(self, tenant_id: str) -> None:
        tenant = await self.tenants.find_by_id(tenant_id)
        if tenant and tenant.active_recruiters >= tenant.recruiter_limit:
            from app.core.exceptions import TenantLimitError

            raise TenantLimitError("Recruiter limit reached for subscription plan")

    def _to_response(self, t: TenantDocument) -> TenantResponse:
        return TenantResponse(
            id=t.id,
            name=t.name,
            slug=t.slug,
            subscription_plan=t.subscription_plan,
            recruiter_limit=t.recruiter_limit,
            active_recruiters=t.active_recruiters,
            usage=t.usage,
            is_active=t.is_active,
        )
