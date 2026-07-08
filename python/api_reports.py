import os
import uuid
import shutil
import threading
import json
import zipfile
from datetime import datetime
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import FileResponse
from typing import List, Optional
from pydantic import BaseModel

router = APIRouter(prefix="/reports", tags=["Reports"])

# In-memory task store: { task_id: { "status": "pending"|"processing"|"completed"|"failed", "pdf_path": str|None } }
_tasks: dict[str, dict] = {}
_tasks_lock = threading.Lock()

TEMP_DIR = "temp_uploads"
HISTORY_FILE = os.path.join(TEMP_DIR, "report_history.json")


def _run_report(task_id: str, saved_files: List[str], template_data: Optional[dict] = None, original_filename: str = "Unknown"):
    """Background worker — processes files and generates a PDF."""
    with _tasks_lock:
        _tasks[task_id]["status"] = "processing"
    try:
        from pdf_generator import generate_pdf
        pdf_path = os.path.join(TEMP_DIR, f"{task_id}.pdf")
        report_config = {"company_name": "Acme Corp (From API)"}
        if template_data:
            report_config["template"] = template_data
        generate_pdf(saved_files, report_config, pdf_path)

        with _tasks_lock:
            _tasks[task_id]["status"] = "completed"
            _tasks[task_id]["pdf_path"] = pdf_path
            
            # Save to history
            history_entry = {
                "task_id": task_id,
                "original_filename": original_filename,
                "template_name": template_data.get("name", "Default") if template_data else "Default",
                "timestamp": datetime.now().isoformat(),
                "pdf_path": pdf_path
            }
            
            history = []
            if os.path.exists(HISTORY_FILE):
                try:
                    with open(HISTORY_FILE, "r") as f:
                        history = json.load(f)
                except (json.JSONDecodeError, IOError):
                    pass
            history.append(history_entry)
            with open(HISTORY_FILE, "w") as f:
                json.dump(history, f, indent=2)
    except Exception as exc:
        with _tasks_lock:
            _tasks[task_id]["status"] = "failed"
            _tasks[task_id]["error"] = str(exc)
    finally:
        # Clean up uploaded source files (keep the generated PDF)
        for fp in saved_files:
            try:
                os.remove(fp)
            except OSError:
                pass


@router.post("/generate")
async def generate_report(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    template_id: Optional[str] = Form(None),
    graphs: Optional[str] = Form(None),
    user_id: str = Form("anonymous"),
    org_id: str = Form("anonymous")
):
    """
    Accepts raw CSV/ULog files from the frontend, saves them, and kicks off
    background processing. Returns a task_id for status polling.
    """
    import api_usage
    api_usage.log_event(user_id, org_id, "REPORT_GENERATED", {"template_id": template_id, "files": [f.filename for f in files]})
    os.makedirs(TEMP_DIR, exist_ok=True)

    task_id = str(uuid.uuid4())
    saved_files: List[str] = []

    for upload in files:
        safe_name = f"{task_id}_{upload.filename}"
        file_path = os.path.join(TEMP_DIR, safe_name)
        with open(file_path, "wb") as buf:
            shutil.copyfileobj(upload.file, buf)
        saved_files.append(file_path)

    with _tasks_lock:
        _tasks[task_id] = {"status": "pending", "pdf_path": None}

    template_data = None
    if template_id:
        from database import SessionLocal
        import models
        db = SessionLocal()
        try:
            t = db.query(models.ReportTemplate).filter(models.ReportTemplate.id == template_id).first()
            if t:
                # Convert the DB model to a dictionary to pass to the background thread
                template_data = {
                    "id": str(t.id),
                    "name": t.name,
                    "description": t.description,
                    "plot_data_source": t.plot_data_source,
                    "throttle_aggregation": t.throttle_aggregation,
                    "saved_graphs": t.saved_graphs,
                }
        finally:
            db.close()
    elif graphs:
        try:
            parsed_graphs = json.loads(graphs)
            template_data = {
                "name": "Custom",
                "saved_graphs": parsed_graphs
            }
        except json.JSONDecodeError:
            pass

    original_filenames = [upload.filename for upload in files] if files else []
    original_filename = ", ".join(original_filenames) if original_filenames else "Unknown"

    # Fire off background processing thread
    thread = threading.Thread(target=_run_report, args=(task_id, saved_files, template_data, original_filename), daemon=True)
    thread.start()

    return {"taskId": task_id, "status": "pending"}


@router.get("/history")
def get_history():
    """Returns the list of reports from the JSON registry (newest first)."""
    with _tasks_lock:
        if not os.path.exists(HISTORY_FILE):
            return []
        try:
            with open(HISTORY_FILE, "r") as f:
                history = json.load(f)
            return list(reversed(history))
        except (json.JSONDecodeError, IOError):
            return []


@router.get("/status/{task_id}")
def get_status(task_id: str):
    """Poll this endpoint until status == 'completed' or 'failed'."""
    with _tasks_lock:
        task = _tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail=f"Task '{task_id}' not found")
    return {"taskId": task_id, "status": task["status"]}


@router.get("/download/{task_id}")
def download_report(task_id: str):
    """Download the generated PDF once status == 'completed'."""
    with _tasks_lock:
        task = _tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail=f"Task '{task_id}' not found")
    if task["status"] != "completed":
        raise HTTPException(status_code=409, detail=f"Report not ready yet — status: {task['status']}")
    pdf_path = task.get("pdf_path")
    if not pdf_path or not os.path.exists(pdf_path):
        raise HTTPException(status_code=500, detail="PDF file missing on server")

    return FileResponse(
        path=pdf_path,
        filename="Drone_Telemetry_Report.pdf",
        media_type="application/pdf",
    )


class BatchDownloadRequest(BaseModel):
    task_ids: List[str]


@router.post("/download-batch")
def download_batch_reports(request: BatchDownloadRequest):
    """Download multiple reports as a ZIP file."""
    with _tasks_lock:
        if not os.path.exists(HISTORY_FILE):
            history = []
        else:
            try:
                with open(HISTORY_FILE, "r") as f:
                    history = json.load(f)
            except (json.JSONDecodeError, IOError):
                history = []
    
    # Map task_id to its history entry
    history_map = {entry["task_id"]: entry for entry in history}
    
    zip_filename = f"batch_reports_{uuid.uuid4().hex[:8]}.zip"
    zip_path = os.path.join(TEMP_DIR, zip_filename)
    
    used_names = {}
    added_count = 0
    
    with zipfile.ZipFile(zip_path, "w") as zf:
        for task_id in request.task_ids:
            entry = history_map.get(task_id)
            if entry and entry.get("pdf_path") and os.path.exists(entry["pdf_path"]):
                orig_name = entry.get("original_filename", "Report")
                if orig_name.endswith(".csv") or orig_name.endswith(".ulog"):
                    base_name = orig_name.rsplit(".", 1)[0]
                else:
                    base_name = orig_name
                
                pdf_name = f"Report_{base_name}.pdf"
                if pdf_name in used_names:
                    used_names[pdf_name] += 1
                    pdf_name = f"Report_{base_name}_{used_names[pdf_name]}.pdf"
                else:
                    used_names[pdf_name] = 0
                
                zf.write(entry["pdf_path"], arcname=pdf_name)
                added_count += 1
                
    if added_count == 0:
        if os.path.exists(zip_path):
            os.remove(zip_path)
        raise HTTPException(status_code=404, detail="No valid PDFs found for the provided task IDs.")
        
    return FileResponse(
        path=zip_path,
        filename="batch_reports.zip",
        media_type="application/zip",
    )
