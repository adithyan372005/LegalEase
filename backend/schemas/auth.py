from pydantic import BaseModel, EmailStr
from typing import Optional

class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    experience: Optional[int] = 0
    location: Optional[str] = None
    specialization: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    experience: Optional[int] = None
    location: Optional[str] = None
    profile_pic: Optional[str] = None
    specialization: Optional[str] = None

    class Config:
        from_attributes = True