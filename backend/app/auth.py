# backend/app/auth.py
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import hashlib
import secrets
from fastapi import HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.config import Config

security = HTTPBearer()

def get_password_hash(password: str) -> str:
    """Hash a password using SHA256 with a random salt."""
    salt = secrets.token_hex(16)
    hash_obj = hashlib.sha256((password + salt).encode())
    hash_str = hash_obj.hexdigest()
    return f"{salt}:{hash_str}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against a stored SHA256 hash."""
    if not hashed_password or ":" not in hashed_password:
        return False
    salt, stored_hash = hashed_password.split(":", 1)
    computed_hash = hashlib.sha256((plain_password + salt).encode()).hexdigest()
    return computed_hash == stored_hash

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=Config.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, Config.SECRET_KEY, algorithm=Config.ALGORITHM)

def decode_token(token: str) -> dict:
    """Decode and validate a JWT token."""
    try:
        payload = jwt.decode(token, Config.SECRET_KEY, algorithms=[Config.ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    """Extract user ID from the JWT token."""
    token = credentials.credentials
    payload = decode_token(token)
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user_id

async def get_current_user_full(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Return the full user document (excluding sensitive fields) of the authenticated user."""
    user_id = await get_current_user(credentials)
    from app.database import Database
    from bson import ObjectId
    db = Database.get_db()
    user = await db.students.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["_id"] = str(user["_id"])
    # Remove hashed_password to avoid leaking it
    user.pop("hashed_password", None)
    return user

def require_role(allowed_roles: list):
    """Dependency to restrict access to users with one of the allowed roles."""
    async def role_checker(user: dict = Depends(get_current_user_full)):
        if user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions"
            )
        return user
    return role_checker