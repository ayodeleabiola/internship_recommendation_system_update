import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict, Optional
import torch
from app.config import Config
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BERTMatcher:
    def __init__(self):
        self.model_name = Config.BERT_MODEL_NAME
        self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
        logger.info(f"Loading BERT model: {self.model_name} on {self.device}")
        self.model = SentenceTransformer(self.model_name, device=self.device)
        logger.info("BERT model loaded successfully")
        
    def generate_embedding(self, text: str) -> np.ndarray:
        """Generate embedding for a single text with error handling"""
        try:
            if not text or text.strip() == "":
                logger.warning("Empty text provided, returning zero vector")
                return np.zeros(384)
            embedding = self.model.encode(text, convert_to_numpy=True)
            return embedding
        except Exception as e:
            logger.error(f"Error generating embedding: {e}")
            return np.zeros(384)
    
    def generate_embeddings_batch(self, texts: List[str]) -> np.ndarray:
        """Generate embeddings for multiple texts efficiently"""
        if not texts:
            logger.warning("Empty text list provided")
            return np.array([])
        try:
            embeddings = self.model.encode(texts, batch_size=32, convert_to_numpy=True)
            return embeddings
        except Exception as e:
            logger.error(f"Error generating batch embeddings: {e}")
            return np.array([])
    
    def compute_similarity(self, embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """Calculate cosine similarity between two embeddings"""
        try:
            similarity = cosine_similarity([embedding1], [embedding2])[0][0]
            return float(similarity)
        except Exception as e:
            logger.error(f"Error computing similarity: {e}")
            return 0.0
    
    def compute_batch_similarities(self, student_embedding: np.ndarray,
                                   internship_embeddings: List[np.ndarray]) -> List[float]:
        """Calculate similarity between one student and multiple internships"""
        if not internship_embeddings:
            return []
        try:
            similarities = cosine_similarity([student_embedding], internship_embeddings)[0]
            return similarities.tolist()
        except Exception as e:
            logger.error(f"Error computing batch similarities: {e}")
            return []
    
    def create_student_profile_text(self, student: dict) -> str:
        """Create comprehensive text representation of student profile"""
        # Extract experience titles
        experience_text = ""
        if student.get('experience'):
            titles = [exp.get('title', '') for exp in student.get('experience', [])]
            experience_text = f"Experience: {', '.join(titles)}"
        
        profile_parts = [
            f"Major: {student.get('major', '')}",
            f"University: {student.get('university', '')}",
            f"Skills: {', '.join(student.get('skills', []))}",
            experience_text,
            f"Resume: {student.get('resume_text', '')}"
        ]
        # Filter out empty parts
        profile_parts = [part for part in profile_parts if part and not part.startswith('Experience: ')]
        return " ".join(profile_parts)
    
    def create_internship_text(self, internship: dict) -> str:
        """Create comprehensive text representation of internship"""
        internship_parts = [
            f"Title: {internship.get('title', '')}",
            f"Company: {internship.get('company', '')}",
            f"Description: {internship.get('description', '')}",
            f"Requirements: {', '.join(internship.get('requirements', []))}",
            f"Skills: {', '.join(internship.get('skills_required', []))}",
            f"Industry: {internship.get('industry', '')}"
        ]
        # Filter out empty parts
        internship_parts = [part for part in internship_parts if part and not part.endswith(': ')]
        return " ".join(internship_parts)
    
    def get_embedding_dimension(self) -> int:
        """Return the dimension of the embeddings"""
        return self.model.get_sentence_embedding_dimension()