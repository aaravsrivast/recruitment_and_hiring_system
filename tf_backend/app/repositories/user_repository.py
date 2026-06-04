from motor.motor_asyncio import AsyncIOMotorDatabase

from app.domain.documents import SessionDocument, UserDocument
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[UserDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "users", UserDocument)

    async def find_by_email(self, email: str, tenant_id: str | None = None) -> UserDocument | None:
        query: dict = {"email": email.lower()}
        if tenant_id:
            query["tenant_id"] = tenant_id
        doc = await self.collection.find_one(query)
        return self._from_doc(doc)


class SessionRepository(BaseRepository[SessionDocument]):
    def __init__(self, db: AsyncIOMotorDatabase):
        super().__init__(db, "sessions", SessionDocument)

    async def find_by_jti(self, jti: str) -> SessionDocument | None:
        doc = await self.collection.find_one({"refresh_token_jti": jti, "revoked": False})
        return self._from_doc(doc)

    async def revoke(self, jti: str) -> None:
        await self.collection.update_one(
            {"refresh_token_jti": jti},
            {"$set": {"revoked": True}},
        )

    async def revoke_all_for_user(self, user_id: str) -> None:
        await self.collection.update_many(
            {"user_id": user_id},
            {"$set": {"revoked": True}},
        )
