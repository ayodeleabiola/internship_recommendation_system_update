from fastapi import APIRouter, HTTPException, Depends
from typing import List
from bson import ObjectId
from pydantic import BaseModel
from app.database import Database
from app.auth import require_role, get_current_user_full
from app.models.internship import Internship, InternshipBase
from datetime import datetime

router = APIRouter(prefix="/internships", tags=["internships"])

# ------------------------------------------------------------------
# Public endpoints
# ------------------------------------------------------------------
@router.get("/")
async def get_internships():
    db = Database.get_db()
    internships = []
    async for internship in db.internships.find({"is_active": True}):
        internship["_id"] = str(internship["_id"])
        internships.append(internship)
    return internships

@router.get("/{internship_id}")
async def get_internship(internship_id: str):
    db = Database.get_db()
    if not ObjectId.is_valid(internship_id):
        raise HTTPException(400, "Invalid internship ID")
    internship = await db.internships.find_one({"_id": ObjectId(internship_id)})
    if not internship:
        raise HTTPException(404, "Internship not found")
    internship["_id"] = str(internship["_id"])
    return internship

# ------------------------------------------------------------------
# Protected endpoints (admin / manager)
# ------------------------------------------------------------------
@router.post("/", dependencies=[Depends(require_role(["admin", "manager"]))])
async def create_internship(internship: InternshipBase):
    db = Database.get_db()
    internship_dict = internship.dict()
    internship_dict["created_at"] = datetime.utcnow()
    result = await db.internships.insert_one(internship_dict)
    internship_dict["_id"] = str(result.inserted_id)
    return internship_dict

@router.put("/{internship_id}", dependencies=[Depends(require_role(["admin", "manager"]))])
async def update_internship(internship_id: str, internship: InternshipBase, current_user=Depends(get_current_user_full)):
    db = Database.get_db()
    if not ObjectId.is_valid(internship_id):
        raise HTTPException(400, "Invalid internship ID")
    existing = await db.internships.find_one({"_id": ObjectId(internship_id)})
    if not existing:
        raise HTTPException(404, "Internship not found")
    if current_user.get("role") != "admin" and existing.get("created_by") != current_user["_id"]:
        raise HTTPException(403, "You can only edit your own internships")
    update_data = internship.dict(exclude_unset=True)
    await db.internships.update_one({"_id": ObjectId(internship_id)}, {"$set": update_data})
    return {"message": "Internship updated"}

@router.delete("/{internship_id}", dependencies=[Depends(require_role(["admin"]))])
async def delete_internship(internship_id: str):
    db = Database.get_db()
    if not ObjectId.is_valid(internship_id):
        raise HTTPException(400, "Invalid internship ID")
    result = await db.internships.delete_one({"_id": ObjectId(internship_id)})
    if result.deleted_count == 0:
        raise HTTPException(404, "Internship not found")
    return {"message": "Internship deleted"}

# ------------------------------------------------------------------
# Admin‑only user management
# ------------------------------------------------------------------
@router.get("/admin/users", dependencies=[Depends(require_role(["admin"]))])
async def get_all_users():
    db = Database.get_db()
    users = []
    async for user in db.students.find():
        user["_id"] = str(user["_id"])
        user.pop("hashed_password", None)
        users.append(user)
    return users

class RoleUpdate(BaseModel):
    role: str

@router.put("/admin/users/{user_id}/role", dependencies=[Depends(require_role(["admin"]))])
async def update_user_role(user_id: str, role_data: RoleUpdate):
    db = Database.get_db()
    if not ObjectId.is_valid(user_id):
        raise HTTPException(400, "Invalid user ID")
    result = await db.students.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"role": role_data.role}}
    )
    if result.matched_count == 0:
        raise HTTPException(404, "User not found")
    return {"message": f"User role updated to {role_data.role}"}

# ------------------------------------------------------------------
# Applicants and shortlist endpoints
# ------------------------------------------------------------------
class ShortlistRequest(BaseModel):
    student_ids: List[str]

@router.get("/{internship_id}/applicants", dependencies=[Depends(require_role(["admin", "manager"]))])
async def get_applicants_for_internship(internship_id: str):
    db = Database.get_db()
    if not ObjectId.is_valid(internship_id):
        raise HTTPException(400, "Invalid internship ID")

    applications = await db.feedback.find({
        "internship_id": internship_id,
        "feedback_type": "apply"
    }).to_list(None)

    result = []
    for app in applications:
        student = await db.students.find_one({"_id": ObjectId(app["student_id"])})
        if student:
            result.append({
                "student_id": str(student["_id"]),
                "name": student.get("name"),
                "email": student.get("email"),
                "cgpa": student.get("cgpa"),
                "skills": student.get("skills"),
                "match_score": app.get("match_score", 0),
                "applied_at": app.get("timestamp")
            })

    result.sort(key=lambda x: x["match_score"], reverse=True)
    return result

@router.post("/{internship_id}/shortlist", dependencies=[Depends(require_role(["admin", "manager"]))])
async def shortlist_students(internship_id: str, request: ShortlistRequest):
    student_ids = request.student_ids
    print(f"DEBUG: internship_id = {internship_id}")
    print(f"DEBUG: student_ids = {student_ids}")
    
    db = Database.get_db()
    if not ObjectId.is_valid(internship_id):
        raise HTTPException(400, "Invalid internship ID")
    if len(student_ids) > 3:
        raise HTTPException(400, "You can shortlist at most 3 students")

    # Clear previous shortlist for this internship
    await db.shortlist.delete_many({"internship_id": internship_id})

    for rank, student_id in enumerate(student_ids, start=1):
        await db.shortlist.insert_one({
            "internship_id": internship_id,
            "student_id": student_id,
            "rank": rank,
            "created_at": datetime.utcnow()
        })
        await db.notifications.insert_one({
            "student_id": student_id,
            "internship_id": internship_id,
            "message": f"Congratulations! You have been shortlisted (Rank #{rank}) for this internship.",
            "read": False,
            "created_at": datetime.utcnow()
        })

    return {"message": f"Shortlisted {len(student_ids)} students"}