from fastapi import APIRouter, HTTPException
from typing import Optional
from bson import ObjectId
from app.database import Database
from app.services.recommendation_engine import RecommendationEngine
from datetime import datetime

router = APIRouter(prefix="/recommendations", tags=["recommendations"])
recommendation_engine = None

@router.on_event("startup")
async def startup_event():
    global recommendation_engine
    db = Database.get_db()
    recommendation_engine = RecommendationEngine(db)

@router.get("/student/{student_id}")
async def get_student_recommendations(student_id: str, top_k: Optional[int] = None):
    if not ObjectId.is_valid(student_id):
        raise HTTPException(400, "Invalid student ID")
    
    recommendations = await recommendation_engine.get_recommendations(student_id, top_k)
    
    return {
        "student_id": student_id,
        "recommendations": recommendations,
        "total_count": len(recommendations)
    }

@router.post("/student/{student_id}/feedback")
async def submit_feedback(student_id: str, internship_id: str, feedback_type: str):
    if not ObjectId.is_valid(student_id) or not ObjectId.is_valid(internship_id):
        raise HTTPException(400, "Invalid ID")
    
    db = Database.get_db()
    
    # For "apply", compute the match score
    match_score = None
    if feedback_type == "apply":
        match_score = await recommendation_engine.get_match_score(student_id, internship_id)
    
    await db.feedback.insert_one({
        "student_id": student_id,
        "internship_id": internship_id,
        "feedback_type": feedback_type,
        "match_score": match_score,
        "timestamp": datetime.utcnow()
    })
    
    if feedback_type == "apply":
        await db.internships.update_one(
            {"_id": ObjectId(internship_id)},
            {"$inc": {"application_count": 1}}
        )
    
    return {"message": f"Feedback '{feedback_type}' recorded successfully"}