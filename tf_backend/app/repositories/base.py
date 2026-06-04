"""Base repository with tenant isolation."""

from datetime import datetime
from typing import Any, Generic, TypeVar

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorCollection, AsyncIOMotorDatabase
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


class BaseRepository(Generic[T]):
    def __init__(self, db: AsyncIOMotorDatabase, collection_name: str, model_class: type[T]):
        self.collection: AsyncIOMotorCollection = db[collection_name]
        self.model_class = model_class

    def _to_doc(self, data: dict[str, Any]) -> dict[str, Any]:
        doc = {k: v for k, v in data.items() if v is not None and k != "id"}
        if "id" in data and data["id"]:
            doc["_id"] = ObjectId(data["id"]) if ObjectId.is_valid(data["id"]) else data["id"]
        return doc

    def _from_doc(self, doc: dict[str, Any] | None) -> T | None:
        if not doc:
            return None
        doc["id"] = str(doc.pop("_id"))
        return self.model_class.model_validate(doc)

    async def find_by_id(self, id: str, tenant_id: str | None = None) -> T | None:
        query: dict[str, Any] = {"_id": ObjectId(id)}
        if tenant_id is not None:
            query["tenant_id"] = tenant_id
        doc = await self.collection.find_one(query)
        return self._from_doc(doc)

    async def create(self, entity: T) -> T:
        data = entity.model_dump()
        now = datetime.utcnow()
        data["created_at"] = data.get("created_at", now)
        data["updated_at"] = now
        doc = self._to_doc(data)
        result = await self.collection.insert_one(doc)
        data["id"] = str(result.inserted_id)
        return self.model_class.model_validate(data)

    async def update(self, id: str, updates: dict[str, Any], tenant_id: str | None = None) -> T | None:
        query: dict[str, Any] = {"_id": ObjectId(id)}
        if tenant_id is not None:
            query["tenant_id"] = tenant_id
        updates["updated_at"] = datetime.utcnow()
        doc = await self.collection.find_one_and_update(
            query,
            {"$set": updates},
            return_document=True,
        )
        return self._from_doc(doc)

    async def delete(self, id: str, tenant_id: str | None = None) -> bool:
        query: dict[str, Any] = {"_id": ObjectId(id)}
        if tenant_id is not None:
            query["tenant_id"] = tenant_id
        result = await self.collection.delete_one(query)
        return result.deleted_count > 0

    async def list(
        self,
        tenant_id: str | None = None,
        filter_extra: dict[str, Any] | None = None,
        skip: int = 0,
        limit: int = 20,
        sort: list[tuple[str, int]] | None = None,
    ) -> tuple[list[T], int]:
        query: dict[str, Any] = filter_extra or {}
        if tenant_id is not None:
            query["tenant_id"] = tenant_id
        total = await self.collection.count_documents(query)
        cursor = self.collection.find(query).skip(skip).limit(limit)
        if sort:
            cursor = cursor.sort(sort)
        items: list[T] = []
        async for doc in cursor:
            entity = self._from_doc(doc)
            if entity:
                items.append(entity)
        return items, total
