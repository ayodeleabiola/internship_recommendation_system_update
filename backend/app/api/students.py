from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database import Database
from app.models.student import Student, StudentBase
from datetime import datetime

# Create router instance
router = APIRouter(prefix="/students", tags=["students"])

@router.get("/")
async def get_students():
    db = Database.get_db()
    students = []
    async for student in db.students.find():
        student["_id"] = str(student["_id"])
        students.append(student)
    return students

@router.get("/{student_id}")
async def get_student(student_id: str):
    db = Database.get_db()
    if not ObjectId.is_valid(student_id):
        raise HTTPException(400, "Invalid student ID")
    
    student = await db.students.find_one({"_id": ObjectId(student_id)})
    if not student:
        raise HTTPException(404, "Student not found")
    
    student["_id"] = str(student["_id"])
    return student

@router.post("/")
async def create_student(student: StudentBase):
    db = Database.get_db()
    student_dict = student.model_dump()
    student_dict["created_at"] = datetime.utcnow()
    student_dict["updated_at"] = datetime.utcnow()
    
    result = await db.students.insert_one(student_dict)
    student_dict["_id"] = str(result.inserted_id)
    
    return student_dict

@router.put("/{student_id}")
async def update_student(student_id: str, student: StudentBase):
    db = Database.get_db()
    if not ObjectId.is_valid(student_id):
        raise HTTPException(400, "Invalid student ID")
    
    update_data = student.model_dump()
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.students.update_one(
        {"_id": ObjectId(student_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(404, "Student not found")
    
    return {"message": "Student updated successfully"}

# ------------------------------------------------------------------
# New endpoints for shortlist and notifications
# ------------------------------------------------------------------
@router.get("/{student_id}/shortlist")
async def get_shortlisted_internships(student_id: str):
    db = Database.get_db()
    if not ObjectId.is_valid(student_id):
        raise HTTPException(400, "Invalid student ID")

    shortlists = await db.shortlist.find({"student_id": student_id}).to_list(None)
    result = []
    for sl in shortlists:
        internship = await db.internships.find_one({"_id": ObjectId(sl["internship_id"])})
        if internship:
            result.append({
                "internship_id": str(internship["_id"]),
                "title": internship.get("title"),
                "company": internship.get("company"),
                "rank": sl.get("rank"),
                "shortlisted_at": sl.get("created_at")
            })
    return result

@router.get("/{student_id}/notifications")
async def get_notifications(student_id: str):
    db = Database.get_db()
    if not ObjectId.is_valid(student_id):
        raise HTTPException(400, "Invalid student ID")
    notifications = await db.notifications.find({"student_id": student_id}).sort("created_at", -1).to_list(None)
    for n in notifications:
        n["_id"] = str(n["_id"])
    return notifications
@router.get("/{student_id}/applications/count")
async def get_student_application_count(student_id: str):
    print(f"🔍 Count endpoint received student_id: {student_id}")   # Debug
    db = Database.get_db()
    if not ObjectId.is_valid(student_id):
        raise HTTPException(400, "Invalid student ID")
    count = await db.feedback.count_documents({
        "student_id": student_id,
        "feedback_type": "apply"
    })
    print(f"🔍 Count found: {count}")                               # Debug
    return {"count": count}