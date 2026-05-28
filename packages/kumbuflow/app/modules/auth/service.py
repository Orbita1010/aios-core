"""Auth service."""

from fastapi import HTTPException
from mysql.connector import Error as MySQLError
from passlib.context import CryptContext
from app.db.mysql import mysql_connection
from app.modules.auth.repository import UsersRepository
from app.modules.auth.jwt_utils import create_access_token
from app.modules.auth.schemas import (
    UserCreate, UserResponse, Token, TokenData
)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class AuthService:
    def __init__(self, repo: UsersRepository | None = None) -> None:
        self.repo = repo or UsersRepository()

    def hash_password(self, password: str) -> str:
        """Hash a password."""
        return pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify password hash."""
        return pwd_context.verify(plain_password, hashed_password)

    def register_user(self, payload: UserCreate) -> UserResponse:
        """Register a new user."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Check if user already exists
                    if self.repo.user_exists(cursor, payload.username, payload.email):
                        raise HTTPException(
                            status_code=409,
                            detail="Username or email already exists."
                        )

                    # Hash password
                    password_hash = self.hash_password(payload.password)

                    # Create user
                    user_data = {
                        "username": payload.username,
                        "email": payload.email,
                        "password_hash": password_hash,
                        "role": payload.role.value,
                        "is_active": True
                    }
                    user_id = self.repo.create(cursor, user_data)
                    row = self.repo.get_by_id(cursor, user_id, self.repo.COLUMNS)

            if not row:
                raise HTTPException(status_code=500, detail="Failed to create user.")

            # Remove password hash from response
            row.pop("password_hash", None)
            return UserResponse(**row)

        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def login(self, username: str, password: str) -> Token:
        """Authenticate user and return JWT token."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Find user
                    user = self.repo.get_user_by_username(cursor, username)
                    if not user:
                        raise HTTPException(
                            status_code=401,
                            detail="Invalid username or password."
                        )

                    # Check if active
                    if not user.get("is_active"):
                        raise HTTPException(
                            status_code=401,
                            detail="User account is inactive."
                        )

                    # Verify password
                    if not self.verify_password(password, user["password_hash"]):
                        raise HTTPException(
                            status_code=401,
                            detail="Invalid username or password."
                        )

                    # Create token
                    token_data = {
                        "sub": user["username"],
                        "role": user["role"],
                        "user_id": user["id"]
                    }
                    access_token = create_access_token(token_data)
                    
                    return Token(access_token=access_token, token_type="bearer")

        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def get_current_user(self, token_data: dict) -> UserResponse:
        """Get current user from token data."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    username = token_data.get("sub")
                    if not username:
                        raise HTTPException(
                            status_code=401,
                            detail="Invalid token."
                        )
                    
                    user = self.repo.get_user_by_username(cursor, username)
                    if not user:
                        raise HTTPException(
                            status_code=401,
                            detail="User not found."
                        )

                    # Remove password hash
                    user.pop("password_hash", None)
                    return UserResponse(**user)

        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc
