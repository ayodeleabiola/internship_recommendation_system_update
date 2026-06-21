import os
from dotenv import load_dotenv

load_dotenv()

# DEBUG - Print the actual MongoDB URL being used
print(f"🔍 DEBUG: MONGODB_URL from env = {os.getenv('MONGODB_URL')}")

class Config:
    # MongoDB - Use localhost (this works!)
    MONGODB_URL = "mongodb://admin:mongodb@localhost:27017"
    DATABASE_NAME = "internship_db"
    
    # BERT Model
    BERT_MODEL_NAME = os.getenv("BERT_MODEL_NAME", "all-MiniLM-L6-v2")
    
    # API Settings
    API_VERSION = os.getenv("API_VERSION", "v1")
    TOP_K_RECOMMENDATIONS = int(os.getenv("TOP_K_RECOMMENDATIONS", "10"))
    
    # Security
    SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")
    ALGORITHM = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    
    # Feature Weights for Hybrid Scoring
    WEIGHTS = {
        "semantic_similarity": 0.6,
        "skill_match": 0.25,
        "cgpa_match": 0.1,
        "experience_match": 0.05
    }