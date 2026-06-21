from pydantic import BaseModel
from typing import List, Dict
from datetime import datetime
from bson import ObjectId

class Recommendation(BaseModel):
    student_id: str
    internship_id: str
    score: float
    scores_breakdown: Dict[str, float]
    created_at: datetime = datetime.utcnow()

class RecommendationLog(BaseModel):
    student_id: str
    recommendations: List[str]
    scores: List[float]
    timestamp: datetime = datetime.utcnow()