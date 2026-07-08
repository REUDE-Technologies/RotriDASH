from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from database import get_db
import models
import bcrypt

router = APIRouter(prefix="/auth", tags=["auth-register"])


class RegisterBody(BaseModel):
    email: str
    password: str


@router.post("/register")
def register(body: RegisterBody, db: Session = Depends(get_db)):
    """
    Public sign-up endpoint.
    Creates a Profile with role='viewer' and profile_status='pending_setup'.
    The user must then complete their profile (name + org) to reach pending_approval,
    and then an admin approves/rejects them.
    """
    email = body.email.strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required.")
    if not body.password or len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    existing = db.query(models.Profile).filter_by(email=email).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists. Try signing in instead."
        )

    password_hash = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt(rounds=10)).decode()
    profile = models.Profile(
        email=email,
        password_hash=password_hash,
        full_name="",
        role="viewer",
        profile_status="pending_setup",
        is_active=True,
        email_verified=True,
    )
    db.add(profile)
    db.commit()
    return {"message": "Account created. Please sign in to complete your profile."}
