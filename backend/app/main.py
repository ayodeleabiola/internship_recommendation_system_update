from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import Config
from app.api import students, internships, recommendations, auth  # Add auth here
from app.database import Database
from contextlib import asynccontextmanager
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("🚀 Starting up...")
    await Database.connect_db()
    logger.info(f"✅ Connected to MongoDB: {Config.DATABASE_NAME}")
    yield
    # Shutdown
    logger.info("👋 Shutting down...")
    await Database.close_db()

# Create FastAPI app
app = FastAPI(
    title="Internship Recommendation System API",
    description="BERT-based semantic matching for internship recommendations",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware – allow all common frontend ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",          # add this line
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",          # and this
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Include routers
app.include_router(auth.router, prefix=f"/api/{Config.API_VERSION}")  # Add this line FIRST
app.include_router(students.router, prefix=f"/api/{Config.API_VERSION}")
app.include_router(internships.router, prefix=f"/api/{Config.API_VERSION}")
app.include_router(recommendations.router, prefix=f"/api/{Config.API_VERSION}")

@app.get("/")
async def root():
    return {
        "message": "Internship Recommendation System API",
        "version": "1.0.0",
        "docs_url": "/docs"
    }

@app.get("/health")
async def health_check():
    try:
        db = Database.get_db()
        await db.command("ping")
        return JSONResponse({"status": "healthy", "database": "connected"})
    except:
        return JSONResponse({"status": "unhealthy", "database": "disconnected"}, status_code=503)