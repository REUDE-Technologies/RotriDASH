import os
import json
from datetime import datetime
from fastapi import APIRouter
import threading

router = APIRouter(prefix="/usage", tags=["Usage"])

LOG_FILE = r"C:\Users\eshwa\Repos\R7\data\usage_logs.json"
_lock = threading.Lock()

def log_event(user_id: str, org_id: str, event_type: str, metadata: dict = None):
    with _lock:
        os.makedirs(os.path.dirname(LOG_FILE), exist_ok=True)
        logs = []
        if os.path.exists(LOG_FILE):
            try:
                with open(LOG_FILE, "r") as f:
                    logs = json.load(f)
            except (json.JSONDecodeError, IOError):
                pass
        
        logs.append({
            "timestamp": datetime.now().isoformat(),
            "user_id": user_id,
            "org_id": org_id,
            "event_type": event_type,
            "metadata": metadata or {}
        })
        
        with open(LOG_FILE, "w") as f:
            json.dump(logs, f, indent=2)

@router.get("/stats")
def get_stats():
    with _lock:
        if not os.path.exists(LOG_FILE):
            return {}
        try:
            with open(LOG_FILE, "r") as f:
                logs = json.load(f)
        except (json.JSONDecodeError, IOError):
            return {}
            
    stats_by_org = {}
    for log in logs:
        org = log.get("org_id", "anonymous")
        evt = log.get("event_type")
        if org not in stats_by_org:
            stats_by_org[org] = {
                "total_logins": 0,
                "total_files_uploaded": 0,
                "total_reports_generated": 0
            }
        
        if evt == "LOGIN":
            stats_by_org[org]["total_logins"] += 1
        elif evt == "FILE_UPLOAD":
            stats_by_org[org]["total_files_uploaded"] += 1
        elif evt == "REPORT_GENERATED":
            stats_by_org[org]["total_reports_generated"] += 1
            
    return stats_by_org
