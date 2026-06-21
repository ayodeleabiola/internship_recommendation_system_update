from typing import List, Dict
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class UserProfiler:
    def __init__(self, db):
        self.db = db
        
    def _normalize_skills(self, skills):
        """Convert skills to a set of lowercased, stripped strings."""
        if not skills:
            return set()
        if isinstance(skills, str):
            # If skills is a single string, split by comma or space
            # This handles cases where skills are stored as a comma-separated string
            parts = [s.strip() for s in skills.replace(',', ' ').split() if s.strip()]
            return set([s.lower() for s in parts])
        # Assume it's a list
        return set([s.lower().strip() for s in skills if s and s.strip()])
        
    def calculate_skill_match_score(self, student_skills: List[str], 
                                   internship_skills: List[str]) -> float:
        student_set = self._normalize_skills(student_skills)
        internship_set = self._normalize_skills(internship_skills)
        
        if not internship_set:
            logger.warning("Internship has no required skills")
            return 0.0
        
        if not student_set:
            logger.warning("Student has no skills")
            return 0.0
        
        intersection = student_set.intersection(internship_set)
        match_score = len(intersection) / len(internship_set)
        
        logger.debug(f"Student skills: {student_set}, Internship skills: {internship_set}, Intersection: {intersection}, Score: {match_score:.2f}")
        
        return match_score
    
    def calculate_cgpa_score(self, student_cgpa: float, min_cgpa: float) -> float:
        if min_cgpa <= 0:
            return 1.0
        if student_cgpa >= min_cgpa:
            return 1.0
        else:
            return max(0, student_cgpa / min_cgpa)