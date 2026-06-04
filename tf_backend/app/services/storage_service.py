"""S3-compatible file storage."""

import uuid
from typing import BinaryIO

import aioboto3
from botocore.config import Config

from app.config import get_settings

settings = get_settings()


class StorageService:
    def __init__(self):
        self.session = aioboto3.Session()

    def _client_kwargs(self) -> dict:
        return {
            "endpoint_url": settings.s3_endpoint_url,
            "aws_access_key_id": settings.s3_access_key,
            "aws_secret_access_key": settings.s3_secret_key,
            "region_name": settings.s3_region,
            "config": Config(signature_version="s3v4"),
            "use_ssl": settings.s3_use_ssl,
        }

    async def upload(
        self,
        file_obj: BinaryIO,
        filename: str,
        content_type: str,
        folder: str = "resumes",
    ) -> tuple[str, str]:
        key = f"{folder}/{uuid.uuid4().hex}_{filename}"
        async with self.session.client("s3", **self._client_kwargs()) as s3:
            await s3.upload_fileobj(
                file_obj,
                settings.s3_bucket_name,
                key,
                ExtraArgs={"ContentType": content_type},
            )
        url = f"{settings.s3_endpoint_url}/{settings.s3_bucket_name}/{key}"
        return key, url

    async def download(self, key: str) -> bytes:
        async with self.session.client("s3", **self._client_kwargs()) as s3:
            response = await s3.get_object(Bucket=settings.s3_bucket_name, Key=key)
            return await response["Body"].read()

    async def delete(self, key: str) -> None:
        async with self.session.client("s3", **self._client_kwargs()) as s3:
            await s3.delete_object(Bucket=settings.s3_bucket_name, Key=key)
