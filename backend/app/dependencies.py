from fastapi import Depends, HTTPException, status
from app.auth import get_current_user
from app.database import Database
from bson import ObjectId

async def get_current_user_with_role(user_id: str = Depends(get_current_user)):
    db = Database.get_db()
    user = await db.students.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

def require_role(required_roles: list):
    async def role_checker(user=Depends(get_current_user_with_role)):
        if user.get("role") not in required_roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return role_checker