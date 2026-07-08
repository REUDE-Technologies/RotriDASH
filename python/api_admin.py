from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
import os
import shutil
from database import get_db
import models
from auth_middleware import CurrentUser, get_current_user, require_admin, require_super_admin

router = APIRouter(prefix="/admin", tags=["admin"])

LOGOS_DIR = r"C:\Users\eshwa\Repos\R7\data\logos"

# ── Helpers ────────────────────────────────────────────────────────────────────

def _map_profile_status(db_status: str) -> str:
    if db_status == "approved":
        return "active"
    if db_status in ("pending_approval", "pending_setup"):
        return "pending"
    return db_status  # rejected, etc.


def _map_status_to_db(api_status: str) -> str:
    if api_status == "active":
        return "approved"
    if api_status == "pending":
        return "pending_approval"
    return api_status


def _serialize_user(u: models.Profile) -> dict:
    return {
        "id": str(u.id),
        "name": u.full_name,
        "email": u.email,
        "role": u.role,
        "status": _map_profile_status(u.profile_status),
        "joined": u.created_at.strftime("%Y-%m-%d") if u.created_at else "",
        "org_id": str(u.organization_id) if u.organization_id else None,
        "org_name": u.organization.name if u.organization else None,
        "is_active": u.is_active,
    }


def _check_org_quota(org_id: str, db: Session) -> tuple[bool, str]:
    """
    Check whether an organization still has room for another approved user.
    Returns (ok: bool, error_message: str).
    Mirrors auth._check_org_quota() from the Streamlit reference app.
    """
    org = db.query(models.Organization).filter(models.Organization.id == org_id).first()
    if not org:
        return False, "Organization not found."
    approved_count = db.query(models.Profile).filter(
        models.Profile.organization_id == org_id,
        models.Profile.profile_status == "approved",
    ).count()
    if approved_count >= org.max_users:
        return False, (
            f"Organization '{org.name}' has reached its user limit "
            f"({approved_count}/{org.max_users}). "
            "Contact your Rotrix administrator to increase the quota."
        )
    return True, ""


# ── Users ──────────────────────────────────────────────────────────────────────

@router.get("/users")
def get_users(
    current_user: CurrentUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    super_admin → all users across all orgs
    org_admin   → only users within their own organization
    """
    query = db.query(models.Profile).join(
        models.Organization,
        models.Profile.organization_id == models.Organization.id,
        isouter=True,
    )

    if current_user.is_super_admin:
        pass  # no filter – see everything
    else:
        # org_admin: restrict to their own org
        if not current_user.organization_id:
            raise HTTPException(status_code=403, detail="Org admin has no organization assigned")
        query = query.filter(models.Profile.organization_id == current_user.organization_id)

    users = query.order_by(models.Profile.created_at.desc()).all()
    return [_serialize_user(u) for u in users]


class StatusUpdate(BaseModel):
    status: str


@router.put("/users/{user_id}/status")
def update_user_status(
    user_id: str,
    body: StatusUpdate,
    current_user: CurrentUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(models.Profile).filter(models.Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # org_admin can only modify users within their org
    if current_user.is_org_admin:
        if str(user.organization_id) != current_user.organization_id:
            raise HTTPException(status_code=403, detail="Cannot modify users outside your organization")

    db_status = _map_status_to_db(body.status)

    # ── Quota enforcement on approval ─────────────────────────────────────────
    # Mirrors approve_profile() in the Streamlit reference app:
    # org_admin approval enforces quota; super_admin bypasses it.
    if db_status == "approved" and current_user.is_org_admin:
        if user.organization_id:
            quota_ok, quota_msg = _check_org_quota(str(user.organization_id), db)
            if not quota_ok:
                raise HTTPException(status_code=409, detail=quota_msg)

    user.profile_status = db_status
    db.commit()
    return {"status": body.status}


class RoleUpdate(BaseModel):
    role: str


ALLOWED_ROLES = {"super_admin", "org_admin", "editor", "viewer"}


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: str,
    body: RoleUpdate,
    current_user: CurrentUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if body.role not in ALLOWED_ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Allowed: {ALLOWED_ROLES}")

    user = db.query(models.Profile).filter(models.Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # org_admin can only manage their own org and cannot promote to super_admin
    if current_user.is_org_admin:
        if str(user.organization_id) != current_user.organization_id:
            raise HTTPException(status_code=403, detail="Cannot modify users outside your organization")
        if body.role == "super_admin":
            raise HTTPException(status_code=403, detail="Org admins cannot grant super_admin role")

    user.role = body.role
    db.commit()
    return {"role": body.role}


@router.delete("/users/{user_id}")
def delete_user(
    user_id: str,
    current_user: CurrentUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(models.Profile).filter(models.Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Prevent self-deletion
    if str(user.id) == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")

    # org_admin can only delete within their org
    if current_user.is_org_admin:
        if str(user.organization_id) != current_user.organization_id:
            raise HTTPException(status_code=403, detail="Cannot delete users outside your organization")

    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@router.get("/my-org")
def get_my_organization(
    current_user: CurrentUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Get details of the current admin's organization, including quota."""
    if not current_user.organization_id:
        raise HTTPException(status_code=400, detail="No organization assigned to this admin")

    org = db.query(models.Organization).filter(models.Organization.id == current_user.organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    user_count = db.query(models.Profile).filter(
        models.Profile.organization_id == org.id,
        models.Profile.profile_status == "approved"
    ).count()

    return {
        "id": str(org.id),
        "name": org.name,
        "max_users": org.max_users,
        "user_count": user_count,
        "created_at": org.created_at.strftime("%Y-%m-%d") if org.created_at else "",
    }


# ── Organizations (super_admin only) ──────────────────────────────────────────

@router.get("/organizations")
def list_organizations(
    current_user: CurrentUser = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    """List all organizations with user counts. Super admin only."""
    orgs = db.query(models.Organization).order_by(models.Organization.created_at.desc()).all()
    result = []
    for org in orgs:
        user_count = db.query(models.Profile).filter(
            models.Profile.organization_id == org.id
        ).count()
        result.append({
            "id": str(org.id),
            "name": org.name,
            "max_users": org.max_users,
            "user_count": user_count,
            "created_at": org.created_at.strftime("%Y-%m-%d") if org.created_at else "",
        })
    return result


class OrgCreate(BaseModel):
    name: str
    max_users: int = 50


@router.post("/organizations")
def create_organization(
    body: OrgCreate,
    current_user: CurrentUser = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(models.Organization).filter_by(name=body.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Organization name already exists")

    org = models.Organization(name=body.name, max_users=body.max_users)
    db.add(org)
    db.commit()
    db.refresh(org)
    return {
        "id": str(org.id),
        "name": org.name,
        "max_users": org.max_users,
        "created_at": org.created_at.strftime("%Y-%m-%d"),
    }


@router.delete("/organizations/{org_id}")
def delete_organization(
    org_id: str,
    current_user: CurrentUser = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    org = db.query(models.Organization).filter(models.Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    db.delete(org)
    db.commit()
    return {"message": "Organization deleted"}


# ── Logo ───────────────────────────────────────────────────────────────────────

@router.post("/logo")
def upload_logo(
    org_id: str = Form(...),
    file: UploadFile = File(...),
    current_user: CurrentUser = Depends(require_admin),
):
    # org_admin can only change their own org's logo
    if current_user.is_org_admin and current_user.organization_id != org_id:
        raise HTTPException(status_code=403, detail="Cannot upload logo for a different organization")

    os.makedirs(LOGOS_DIR, exist_ok=True)
    file_path = os.path.join(LOGOS_DIR, f"{org_id}_logo.png")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"message": "Logo uploaded successfully"}


@router.get("/logo/{org_id}")
def get_logo(org_id: str):
    file_path = os.path.join(LOGOS_DIR, f"{org_id}_logo.png")
    if os.path.exists(file_path):
        return FileResponse(file_path)
    raise HTTPException(status_code=404, detail="Logo not found")
