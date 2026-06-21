from fastapi import APIRouter, HTTPException, Depends, status
from app.database import Database
from app.models.student import StudentCreate, StudentLogin, Token
from app.auth import get_password_hash, verify_password, create_access_token, get_current_user_full
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/auth", tags=["Authentication"])

def validate_password(password: str):
    if len(password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    return True

@router.post("/register", response_model=Token)
async def register(user_data: StudentCreate):
    db = Database.get_db()
    validate_password(user_data.password)

    # 🔍 DEBUG: Print incoming data
    print(f"📥 Received registration data: {user_data}")
    print(f"📥 Skills received: {user_data.skills}")

    existing = await db.students.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(400, "Email already registered")

    hashed = get_password_hash(user_data.password)
    user_dict = user_data.dict(exclude={"password"})
    user_dict["hashed_password"] = hashed
    user_dict["created_at"] = datetime.utcnow()
    user_dict["updated_at"] = datetime.utcnow()

    # 🔍 DEBUG: Print the document before insertion
    print(f"📥 User dict to insert: {user_dict}")

    result = await db.students.insert_one(user_dict)
    user_id = str(result.inserted_id)
    role = user_dict.get("role", "student")

    access_token = create_access_token(data={"sub": user_id, "role": role})
    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user_id,
        name=user_dict["name"],
        email=user_dict["email"],
        role=role
    )

@router.post("/login", response_model=Token)
async def login(user_data: StudentLogin):
    db = Database.get_db()
    user = await db.students.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user.get("hashed_password", "")):
        raise HTTPException(401, "Invalid email or password")

    user_id = str(user["_id"])
    role = user.get("role", "student")
    access_token = create_access_token(data={"sub": user_id, "role": role})
    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user_id,
        name=user.get("name", ""),
        email=user.get("email", ""),
        role=role
    )

@router.get("/me")
async def get_me(user=Depends(get_current_user_full)):
    return {
        "id": user["_id"],
        "name": user["name"],
        "email": user["email"],
        "university": user.get("university"),
        "major": user.get("major"),
        "cgpa": user.get("cgpa"),
        "graduation_year": user.get("graduation_year"),
        "skills": user.get("skills", []),   # ✅ This is already correct
        "role": user.get("role", "student")
    }