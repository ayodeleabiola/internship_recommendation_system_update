from app.api.students import router as students_router
from app.api.internships import router as internships_router
from app.api.recommendations import router as recommendations_router

__all__ = ["students_router", "internships_router", "recommendations_router"]