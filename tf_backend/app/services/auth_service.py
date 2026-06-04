from datetime import datetime, timedelta, timezone

from jose import jwt
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.config import get_settings
from app.core.exceptions import ConflictError, UnauthorizedError, ValidationError
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_mfa_secret,
    generate_password_reset_token,
    get_mfa_provisioning_uri,
    hash_password,
    verify_mfa_token,
    verify_password,
)
from app.domain.documents import SessionDocument, UserDocument
from app.domain.enums import UserRole
from app.repositories.user_repository import SessionRepository, UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserResponse

settings = get_settings()


class AuthService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.users = UserRepository(db)
        self.sessions = SessionRepository(db)
        self.db = db

    async def register(self, data: RegisterRequest) -> UserResponse:
        existing = await self.users.find_by_email(data.email, data.tenant_id)
        if existing:
            raise ConflictError("Email already registered")
        user = UserDocument(
            tenant_id=data.tenant_id,
            email=data.email.lower(),
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            role=data.role,
        )
        created = await self.users.create(user)
        return self._to_response(created)

    async def login(
        self,
        data: LoginRequest,
        user_agent: str | None = None,
        ip_address: str | None = None,
    ) -> TokenResponse:
        user = await self.users.find_by_email(data.email)
        if not user or not verify_password(data.password, user.hashed_password):
            raise UnauthorizedError("Invalid credentials")
        if not user.is_active:
            raise UnauthorizedError("Account disabled")
        if user.mfa_enabled:
            if not data.mfa_token or not user.mfa_secret:
                raise ValidationError("MFA token required")
            if not verify_mfa_token(user.mfa_secret, data.mfa_token):
                raise UnauthorizedError("Invalid MFA token")

        access = create_access_token(user.id, user.role, user.tenant_id)
        refresh = create_refresh_token(user.id, user.tenant_id)
        payload = decode_token(refresh)

        session = SessionDocument(
            user_id=user.id,
            tenant_id=user.tenant_id,
            refresh_token_jti=payload["jti"],
            user_agent=user_agent,
            ip_address=ip_address,
            expires_at=datetime.now(timezone.utc)
            + timedelta(days=settings.refresh_token_expire_days),
        )
        await self.sessions.create(session)
        await self.users.update(user.id, {"last_login": datetime.utcnow()})

        return TokenResponse(
            access_token=access,
            refresh_token=refresh,
            expires_in=settings.access_token_expire_minutes * 60,
        )

    async def refresh(self, refresh_token: str) -> TokenResponse:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise UnauthorizedError("Invalid refresh token")
        session = await self.sessions.find_by_jti(payload["jti"])
        if not session:
            raise UnauthorizedError("Session revoked or expired")
        user = await self.users.find_by_id(payload["sub"])
        if not user:
            raise UnauthorizedError("User not found")

        access = create_access_token(user.id, user.role, user.tenant_id)
        new_refresh = create_refresh_token(user.id, user.tenant_id)
        new_payload = decode_token(new_refresh)
        await self.sessions.revoke(payload["jti"])
        await self.sessions.create(
            SessionDocument(
                user_id=user.id,
                tenant_id=user.tenant_id,
                refresh_token_jti=new_payload["jti"],
                expires_at=datetime.now(timezone.utc)
                + timedelta(days=settings.refresh_token_expire_days),
            )
        )
        return TokenResponse(
            access_token=access,
            refresh_token=new_refresh,
            expires_in=settings.access_token_expire_minutes * 60,
        )

    async def logout(self, refresh_token: str) -> None:
        payload = decode_token(refresh_token)
        await self.sessions.revoke(payload["jti"])

    async def logout_all(self, user_id: str) -> None:
        await self.sessions.revoke_all_for_user(user_id)

    async def setup_mfa(self, user_id: str) -> dict:
        user = await self.users.find_by_id(user_id)
        if not user:
            raise UnauthorizedError("User not found")
        secret = generate_mfa_secret()
        await self.users.update(user_id, {"mfa_secret": secret})
        return {
            "secret": secret,
            "provisioning_uri": get_mfa_provisioning_uri(secret, user.email),
        }

    async def enable_mfa(self, user_id: str, token: str) -> None:
        user = await self.users.find_by_id(user_id)
        if not user or not user.mfa_secret:
            raise ValidationError("MFA not initialized")
        if not verify_mfa_token(user.mfa_secret, token):
            raise UnauthorizedError("Invalid MFA token")
        await self.users.update(user_id, {"mfa_enabled": True})

    async def request_password_reset(self, email: str) -> str:
        user = await self.users.find_by_email(email)
        if not user:
            return "If the email exists, a reset link was sent"
        token = generate_password_reset_token()
        await self.db.password_reset_tokens.insert_one(
            {
                "user_id": user.id,
                "token": token,
                "expires_at": datetime.utcnow() + timedelta(hours=1),
            }
        )
        return token

    async def confirm_password_reset(self, token: str, new_password: str) -> None:
        doc = await self.db.password_reset_tokens.find_one({"token": token})
        if not doc or doc["expires_at"] < datetime.utcnow():
            raise ValidationError("Invalid or expired reset token")
        await self.users.update(
            doc["user_id"],
            {"hashed_password": hash_password(new_password)},
        )
        await self.db.password_reset_tokens.delete_one({"token": token})

    def _to_response(self, user: UserDocument) -> UserResponse:
        return UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            tenant_id=user.tenant_id,
            mfa_enabled=user.mfa_enabled,
        )

    async def get_user(self, user_id: str) -> UserResponse:
        user = await self.users.find_by_id(user_id)
        if not user:
            raise UnauthorizedError("User not found")
        return self._to_response(user)
