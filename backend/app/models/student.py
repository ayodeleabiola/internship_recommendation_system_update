from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    STUDENT = "student"
    MANAGER = "manager"
    ADMIN = "admin"

class StudentBase(BaseModel):
    name: str
    email: str
    university: str
    major: str
    cgpa: float = Field(ge=0, le=4.0)
    graduation_year: int
    skills: List[str] = []
    experience: List[dict] = []
    preferred_locations: List[str] = []
    preferred_industries: List[str] = []
    resume_text: Optional[str] = None
    role: UserRole = UserRole.STUDENT

class Student(StudentBase):
    id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    embedding: Optional[List[float]] = None
    hashed_password: Optional[str] = None

# Auth models
class StudentCreate(BaseModel):
    name: str
    email: str
    password: str
    university: str
    major: str
    cgpa: float
    graduation_year: int
    skills: List[str] = []
    role: Optional[UserRole] = UserRole.STUDENT

class StudentLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: str
    name: str
    email: str
    role: str