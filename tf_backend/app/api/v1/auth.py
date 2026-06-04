from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.dependencies import CurrentUser, get_auth_service, get_current_user
from app.schemas.auth import (
    LoginRequest,
    MFAEnableRequest,
    MFAVerifyRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.services.auth_service import AuthService

router = APIRouter()


@router.post("/register", response_model=UserResponse)
async def register(
    data: RegisterRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    return await auth.register(data)


@router.post("/login", response_model=TokenResponse)
async def login(
    data: LoginRequest,
    request: Request,
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    return await auth.login(
        data,
        user_agent=request.headers.get("user-agent"),
        ip_address=request.client.host if request.client else None,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    data: RefreshRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    return await auth.refresh(data.refresh_token)


@router.post("/logout")
async def logout(
    data: RefreshRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    await auth.logout(data.refresh_token)
    return {"message": "Logged out"}


@router.post("/logout-all")
async def logout_all(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    await auth.logout_all(user.user_id)
    return {"message": "All sessions revoked"}


@router.get("/me", response_model=UserResponse)
async def me(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    return await auth.get_user(user.user_id)


@router.post("/mfa/setup")
async def mfa_setup(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    return await auth.setup_mfa(user.user_id)


@router.post("/mfa/enable")
async def mfa_enable(
    data: MFAEnableRequest,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    await auth.enable_mfa(user.user_id, data.mfa_token)
    return {"message": "MFA enabled"}


@router.post("/password-reset/request")
async def password_reset_request(
    data: PasswordResetRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    token = await auth.request_password_reset(data.email)
    return {"message": "If the email exists, a reset link was sent", "token": token}


@router.post("/password-reset/confirm")
async def password_reset_confirm(
    data: PasswordResetConfirm,
    auth: Annotated[AuthService, Depends(get_auth_service)],
):
    await auth.confirm_password_reset(data.token, data.new_password)
    return {"message": "Password updated"}
