from typing import List, Dict
import numpy as np
from bson import ObjectId
from app.config import Config
from app.services.bert_matcher import BERTMatcher
from app.services.user_profiler import UserProfiler
import logging

logger = logging.getLogger(__name__)

class RecommendationEngine:
    def __init__(self, db):
        self.db = db
        self.bert_matcher = BERTMatcher()
        self.user_profiler = UserProfiler(db)

    # --- NEW METHOD: get match score for a specific application ---
    async def get_match_score(self, student_id: str, internship_id: str) -> float:
        """Return the match score for a specific student-internship pair."""
        student = await self.db.students.find_one({"_id": ObjectId(student_id)})
        internship = await self.db.internships.find_one({"_id": ObjectId(internship_id)})
        if not student or not internship:
            return 0.0

        student_text = self.bert_matcher.create_student_profile_text(student)
        student_embedding = self.bert_matcher.generate_embedding(student_text)
        internship_text = self.bert_matcher.create_internship_text(internship)
        internship_embedding = self.bert_matcher.generate_embedding(internship_text)

        semantic = self.bert_matcher.compute_similarity(student_embedding, internship_embedding)
        skill = self.user_profiler.calculate_skill_match_score(
            student.get("skills", []),
            internship.get("skills_required", [])
        )
        cgpa = self.user_profiler.calculate_cgpa_score(
            student.get("cgpa", 0),
            internship.get("min_cgpa", 0)
        )
        weights = Config.WEIGHTS
        return (weights["semantic_similarity"] * semantic +
                weights["skill_match"] * skill +
                weights["cgpa_match"] * cgpa)

    async def get_recommendations(self, student_id: str, top_k: int = None) -> List[Dict]:
        if top_k is None:
            top_k = Config.TOP_K_RECOMMENDATIONS
            
        # Convert student_id to ObjectId
        student = await self.db.students.find_one({"_id": ObjectId(student_id)})
        if not student:
            print(f"DEBUG: Student {student_id} not found")
            return []
        print(f"DEBUG: Student found: {student.get('name')}, skills: {student.get('skills')}, CGPA: {student.get('cgpa')}")
        
        # Generate student embedding
        student_text = self.bert_matcher.create_student_profile_text(student)
        student_embedding = self.bert_matcher.generate_embedding(student_text)
        print(f"DEBUG: Student embedding norm: {np.linalg.norm(student_embedding):.4f}")
        
        # Get active internships
        internships = await self.db.internships.find({"is_active": True}).to_list(None)
        print(f"DEBUG: Found {len(internships)} active internships")
        if not internships:
            return []
        
        recommendations = []
        for idx, internship in enumerate(internships):
            internship_text = self.bert_matcher.create_internship_text(internship)
            internship_embedding = self.bert_matcher.generate_embedding(internship_text)
            
            semantic_score = self.bert_matcher.compute_similarity(student_embedding, internship_embedding)
            skill_score = self.user_profiler.calculate_skill_match_score(
                student.get("skills", []),
                internship.get("skills_required", [])
            )
            cgpa_score = self.user_profiler.calculate_cgpa_score(
                student.get("cgpa", 0),
                internship.get("min_cgpa", 0)
            )
            weights = Config.WEIGHTS
            total_score = (
                weights["semantic_similarity"] * semantic_score +
                weights["skill_match"] * skill_score +
                weights["cgpa_match"] * cgpa_score
            )
            
            if idx < 5:
                print(f"DEBUG: {internship.get('title')[:30]} : semantic={semantic_score:.3f}, skill={skill_score:.3f}, cgpa={cgpa_score:.3f}, total={total_score:.3f}")
            
            # 🔧 FIX: Convert all ObjectId fields to strings
            internship_copy = dict(internship)
            for key, value in internship_copy.items():
                if isinstance(value, ObjectId):
                    internship_copy[key] = str(value)
            
            recommendations.append({
                "internship_id": str(internship["_id"]),
                "internship": internship_copy,   # Use cleaned copy
                "total_score": total_score,
                "scores": {
                    "semantic": semantic_score,
                    "skill_match": skill_score,
                    "cgpa_match": cgpa_score
                }
            })
        
        recommendations.sort(key=lambda x: x["total_score"], reverse=True)
        return recommendations[:top_k]