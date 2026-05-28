"""Auth routes."""

from fastapi import APIRouter, Body, Depends
from app.modules.auth.schemas import (
    UserCreate, UserResponse, Token
)
from app.modules.auth.service import AuthService
from app.modules.auth.dependencies import get_current_user

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
service = AuthService()


@router.post("/register", response_model=UserResponse, status_code=201)
def register(payload: UserCreate = Body(...)) -> UserResponse:
    """Register a new user."""
    return service.register_user(payload)


@router.post("/login", response_model=Token)
def login(username: str = Body(...), password: str = Body(...)) -> Token:
    """Login with username and password."""
    return service.login(username, password)


@router.get("/me", response_model=UserResponse)
def get_me(user: dict = Depends(get_current_user)) -> UserResponse:
    """Get current user information."""
    return service.get_current_user(user)
