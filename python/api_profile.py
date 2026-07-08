"""
api_profile.py
──────────────
Profile setup endpoint called after sign-up, matching the original Streamlit submit_profile() flow:
  1. User signs up  → profile_status = pending_setup
  2. User fills in name + org → POST /profile/setup → profile_status = pending_approval
  3. Admin (super_admin or org_admin) approves/rejects from AdminView
  4. On approval → profile_status = approved → user lands on dashboard
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
import models
from auth_middleware import CurrentUser, get_current_user

router = APIRouter(prefix="/profile", tags=["profile"])


class ProfileSetupBody(BaseModel):
    full_name: str
    organization_name: str  # user types their company name; created if it doesn't exist


@router.post("/setup")
def submit_profile_setup(
    body: ProfileSetupBody,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Called from the ProfileSetup screen after sign-up.
    Mirrors auth.submit_profile() from the Streamlit reference app:
      - Finds or creates the organization by name
      - Updates full_name and organization_id on the profile
      - Sets profile_status to pending_approval (unless user is already an admin)
    """
    full_name = body.full_name.strip()
    org_name = body.organization_name.strip()

    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required.")
    if not org_name:
        raise HTTPException(status_code=400, detail="Organization name is required.")

    profile = db.query(models.Profile).filter(models.Profile.id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")

    # 1. Find or create organization
    org = db.query(models.Organization).filter_by(name=org_name).first()
    if not org:
        org = models.Organization(name=org_name, max_users=50)
        db.add(org)
        db.flush()  # get org.id without committing

    # 2. Check org quota before allowing setup (mirrors Streamlit _check_org_quota)
    if not current_user.is_admin:
        approved_count = db.query(models.Profile).filter(
            models.Profile.organization_id == org.id,
            models.Profile.profile_status == "approved",
        ).count()
        if approved_count >= org.max_users:
            raise HTTPException(
                status_code=409,
                detail=f"Organization '{org.name}' has reached its user limit ({org.max_users}). "
                       "Contact your administrator to increase the quota."
            )

    # 3. Update the profile
    profile.full_name = full_name
    profile.organization_id = org.id

    # Admins don't need re-approval; new users always go to pending_approval
    if profile.role in ("super_admin", "org_admin"):
        # Admin editing their own profile — keep existing approved status
        profile.profile_status = profile.profile_status or "approved"
    else:
        profile.profile_status = "pending_approval"

    db.commit()
    db.refresh(profile)

    return {
        "message": "Profile submitted for approval." if profile.profile_status == "pending_approval" else "Profile updated.",
        "profile_status": profile.profile_status,
        "organization_id": str(org.id),
        "organization_name": org.name,
    }


@router.post("/resubmit")
def resubmit_profile(
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Called when a rejected user clicks 'Re-submit'.
    Resets profile_status to pending_setup so they can edit their details again.
    Mirrors set_own_profile_pending_setup() from the Streamlit reference app.
    """
    profile = db.query(models.Profile).filter(models.Profile.id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")
    if profile.profile_status != "rejected":
        raise HTTPException(status_code=400, detail="Only rejected profiles can be re-submitted.")

    profile.profile_status = "pending_setup"
    db.commit()
    return {"message": "Profile reset. Please update your details and re-submit.", "profile_status": "pending_setup"}
