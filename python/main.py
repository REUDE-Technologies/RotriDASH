from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models
import api_calculators
import api_reports
import api_analysis
import api_templates
import api_admin
import api_usage
import api_profile

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Migrated Microservice API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(api_calculators.router)
app.include_router(api_reports.router)
app.include_router(api_analysis.router)
app.include_router(api_templates.router)
app.include_router(api_admin.router)
app.include_router(api_usage.router)
app.include_router(api_profile.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/organizations")
def get_organizations(db: Session = Depends(get_db)):
    return db.query(models.Organization).all()
