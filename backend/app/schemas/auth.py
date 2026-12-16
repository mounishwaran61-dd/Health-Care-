from typing import Literal
from pydantic import BaseModel, EmailStr, Field

from app.schemas.user import UserOut


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: Literal["patient", "doctor"] = "patient"
    phone: str | None = Field(default=None, max_length=30)
    specialization: str | None = Field(default="General Medicine", max_length=100)
    license_number: str | None = Field(default=None, max_length=60)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
