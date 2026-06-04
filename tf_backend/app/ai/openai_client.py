"""OpenAI client with retry, rate limiting, and token tracking."""

import asyncio
import time
from typing import TypeVar

from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from openai import AsyncOpenAI
from pydantic import BaseModel
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import get_settings
from app.db.redis_client import get_redis

settings = get_settings()
T = TypeVar("T", bound=BaseModel)

_client: AsyncOpenAI | None = None
_embeddings: OpenAIEmbeddings | None = None
_chat: ChatOpenAI | None = None


def get_openai_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(api_key=settings.openai_api_key)
    return _client


def get_embeddings() -> OpenAIEmbeddings:
    global _embeddings
    if _embeddings is None:
        _embeddings = OpenAIEmbeddings(
            model=settings.openai_embedding_model,
            openai_api_key=settings.openai_api_key,
        )
    return _embeddings


def get_chat_llm() -> ChatOpenAI:
    global _chat
    if _chat is None:
        _chat = ChatOpenAI(
            model=settings.openai_model,
            openai_api_key=settings.openai_api_key,
            temperature=0.2,
        )
    return _chat


class TokenTracker:
    @staticmethod
    async def track(tenant_id: str | None, tokens: int) -> None:
        if not tenant_id:
            return
        try:
            redis = get_redis()
            period = time.strftime("%Y-%m")
            key = f"tokens:{tenant_id}:{period}"
            await redis.incrby(key, tokens)
        except RuntimeError:
            pass


async def check_rate_limit(tenant_id: str | None) -> None:
    try:
        redis = get_redis()
        key = f"openai_rpm:{tenant_id or 'global'}:{int(time.time()) // 60}"
        count = await redis.incr(key)
        if count == 1:
            await redis.expire(key, 120)
        if count > settings.openai_rate_limit_rpm:
            from app.core.exceptions import RateLimitError

            raise RateLimitError("OpenAI rate limit exceeded for tenant")
    except RuntimeError:
        pass


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=30),
    reraise=True,
)
async def structured_completion(
    prompt: str,
    output_model: type[T],
    tenant_id: str | None = None,
    system: str = "You are an expert recruitment AI assistant. Respond with valid structured data only.",
) -> T:
    await check_rate_limit(tenant_id)
    client = get_openai_client()
    response = await client.beta.chat.completions.parse(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": prompt},
        ],
        response_format=output_model,
    )
    parsed = response.choices[0].message.parsed
    if parsed is None:
        raise ValueError("Failed to parse structured OpenAI response")
    if response.usage:
        await TokenTracker.track(tenant_id, response.usage.total_tokens)
    return parsed


async def embed_texts(texts: list[str], tenant_id: str | None = None) -> list[list[float]]:
    await check_rate_limit(tenant_id)
    emb = get_embeddings()
    vectors = await asyncio.to_thread(emb.embed_documents, texts)
    await TokenTracker.track(tenant_id, sum(len(t.split()) for t in texts))
    return vectors
