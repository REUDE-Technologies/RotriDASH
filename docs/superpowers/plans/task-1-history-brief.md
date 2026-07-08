# Task 1: Backend History Endpoints (`api_reports.py`)

**Objective:** Track generated reports persistently so they can be fetched later.

**Requirements:**
1. In `api_reports.py`, create a simple JSON-backed registry (e.g., `report_history.json` in the `TEMP_DIR` or root) to store metadata when a report is successfully generated.
2. The metadata should be a dictionary appended to this list: 
   - `task_id` (str)
   - `original_filename` (str)
   - `template_name` (str - get from `template_data.get("name", "Default")`)
   - `timestamp` (str - ISO format is fine)
   - `pdf_path` (str)
3. Modify `_run_report` to append to and save this JSON file when `generate_pdf` succeeds.
4. Create a new endpoint `GET /reports/history` that reads this JSON file and returns the list of reports (newest first). If the file doesn't exist, return `[]`.
5. Ensure thread-safe writing/reading of the JSON file by using a lock (you can reuse `_tasks_lock` or create a new one).

**Files to modify:**
- `C:\Users\eshwa\Repos\R7\python\api_reports.py`
