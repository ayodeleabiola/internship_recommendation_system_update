from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class InternshipBase(BaseModel):
    title: str
    company: str
    description: str
    requirements: List[str] = []          # default empty list
    skills_required: List[str]
    location: str
    duration_months: int
    stipend: Optional[float] = None
    min_cgpa: float = 0.0
    preferred_majors: List[str] = []      # default empty list
    application_deadline: datetime
    is_active: bool = True
    industry: str
    experience_level: str

class Internship(InternshipBase):
    id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    embedding: Optional[List[float]] = None
    view_count: int = 0
    application_count: int = 0