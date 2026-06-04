"""Authentication schemas."""

from pydantic import BaseModel, EmailStr, Field

from app.domain.enums import UserRole


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    mfa_token: str | None = None
    tenant_slug: str | None = None


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str
    role: UserRole = UserRole.CANDIDATE
    tenant_id: str | None = None


class RefreshRequest(BaseModel):
    refresh_token: str


class MFAEnableRequest(BaseModel):
    mfa_token: str


class MFAVerifyRequest(BaseModel):
    mfa_token: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: UserRole
    tenant_id: str | None
    mfa_enabled: bool
