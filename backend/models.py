"""Pydantic models / schemas (request + response)."""
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=2, max_length=60)
    username: Optional[str] = Field(default=None, min_length=3, max_length=30)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, v):
        if v is None:
            return v
        return v.lower().strip()


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict


class UserOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    username: Optional[str] = None
    display_name: str
    role: str = "user"
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    credits: int = 0
    plan: str = "free"
    is_creator: bool = False
    creator_verified: bool = False
    must_change_password: bool = False
    provider: str = "email"
    created_at: Optional[str] = None


class UpdateProfileIn(BaseModel):
    display_name: Optional[str] = Field(default=None, min_length=2, max_length=60)
    username: Optional[str] = Field(default=None, min_length=3, max_length=30)
    bio: Optional[str] = Field(default=None, max_length=400)
    avatar_url: Optional[str] = None
    is_creator: Optional[bool] = None


class PromptCreateIn(BaseModel):
    title: str = Field(min_length=4, max_length=140)
    description: str = Field(min_length=10, max_length=1200)
    prompt_text: str = Field(min_length=10, max_length=8000)
    category: str
    model: str
    style_tags: List[str] = Field(default_factory=list, max_length=10)
    tags: List[str] = Field(default_factory=list, max_length=15)
    price_usd: float = Field(default=0.0, ge=0.0, le=999.0)
    preview_image_url: Optional[str] = None


class PromptUpdateIn(BaseModel):
    title: Optional[str] = Field(default=None, min_length=4, max_length=140)
    description: Optional[str] = Field(default=None, min_length=10, max_length=1200)
    prompt_text: Optional[str] = Field(default=None, min_length=10, max_length=8000)
    category: Optional[str] = None
    model: Optional[str] = None
    style_tags: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    price_usd: Optional[float] = Field(default=None, ge=0.0, le=999.0)
    preview_image_url: Optional[str] = None


class AiPreviewIn(BaseModel):
    prompt: str = Field(min_length=8, max_length=2000)


class NewsletterIn(BaseModel):
    email: EmailStr
