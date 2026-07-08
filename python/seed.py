import os
import bcrypt
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine
import models

# Use the same connection string from database.py
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5433/appdb")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

db = SessionLocal()

def make_hash(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt(rounds=10)).decode()

try:
    # ── Organizations ──────────────────────────────────────────────────────────
    demo_org = db.query(models.Organization).filter_by(name="RotriDASH Demo").first()
    if not demo_org:
        demo_org = models.Organization(name="RotriDASH Demo", max_users=50)
        db.add(demo_org)
        db.commit()
        db.refresh(demo_org)
        print(f"Created org: RotriDASH Demo  (id={demo_org.id})")
    else:
        print(f"Org 'RotriDASH Demo' already exists  (id={demo_org.id})")

    acme_org = db.query(models.Organization).filter_by(name="Acme Corp").first()
    if not acme_org:
        acme_org = models.Organization(name="Acme Corp", max_users=20)
        db.add(acme_org)
        db.commit()
        db.refresh(acme_org)
        print(f"Created org: Acme Corp  (id={acme_org.id})")
    else:
        print(f"Org 'Acme Corp' already exists  (id={acme_org.id})")

    # ── 1. Super Admin ─────────────────────────────────────────────────────────
    superadmin_email = "superadmin@rotridash.com"
    superadmin = db.query(models.Profile).filter_by(email=superadmin_email).first()
    if not superadmin:
        superadmin = models.Profile(
            email=superadmin_email,
            password_hash=make_hash("SuperAdmin@123"),
            full_name="Super Administrator",
            role="super_admin",
            organization_id=demo_org.id,
            is_active=True,
            profile_status="approved",
        )
        db.add(superadmin)
        db.commit()
        print("✅  Created Super Admin  — superadmin@rotridash.com / SuperAdmin@123")
    else:
        print("ℹ️   Super Admin already exists.")

    # ── 2. Org Admin (scoped to Acme Corp) ────────────────────────────────────
    orgadmin_email = "orgadmin@acmecorp.com"
    orgadmin = db.query(models.Profile).filter_by(email=orgadmin_email).first()
    if not orgadmin:
        orgadmin = models.Profile(
            email=orgadmin_email,
            password_hash=make_hash("OrgAdmin@123"),
            full_name="Acme Org Admin",
            role="org_admin",
            organization_id=acme_org.id,
            is_active=True,
            profile_status="approved",
        )
        db.add(orgadmin)
        db.commit()
        print("✅  Created Org Admin    — orgadmin@acmecorp.com / OrgAdmin@123")
    else:
        print("ℹ️   Org Admin already exists.")

    # ── 3. Normal Viewer User (scoped to Acme Corp) ───────────────────────────
    viewer_email = "user@acmecorp.com"
    viewer = db.query(models.Profile).filter_by(email=viewer_email).first()
    if not viewer:
        viewer = models.Profile(
            email=viewer_email,
            password_hash=make_hash("User@123"),
            full_name="Jane Viewer",
            role="viewer",
            organization_id=acme_org.id,
            is_active=True,
            profile_status="approved",
        )
        db.add(viewer)
        db.commit()
        print("✅  Created Normal User  — user@acmecorp.com / User@123")
    else:
        print("ℹ️   Normal User already exists.")

    # ── Legacy admin (keep for backwards compat) ──────────────────────────────
    legacy_email = "admin@rotridash.com"
    legacy = db.query(models.Profile).filter_by(email=legacy_email).first()
    if not legacy:
        legacy = models.Profile(
            email=legacy_email,
            password_hash=make_hash("admin123"),
            full_name="Admin User",
            role="super_admin",
            organization_id=demo_org.id,
            is_active=True,
            profile_status="approved",
        )
        db.add(legacy)
        db.commit()
        print("✅  Created Legacy Admin — admin@rotridash.com / admin123")
    else:
        print("ℹ️   Legacy Admin already exists.")

    print("\n── Seed complete ──")
    print("Roles available: super_admin | org_admin | editor | viewer")

except Exception as e:
    db.rollback()
    print(f"Error seeding database: {e}")
    raise
finally:
    db.close()
