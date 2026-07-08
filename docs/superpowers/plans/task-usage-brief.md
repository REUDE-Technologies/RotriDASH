# Task 3: Usage Tracking

**Objective:** Implement a lightweight telemetry/usage tracking system to log major actions (logins, file uploads, report generations).

**Files to modify:**
- `python/main.py` (Register new router)
- `python/api_usage.py` (New file)
- `python/api_analysis.py` (Inject tracking)
- `python/api_reports.py` (Inject tracking)
- `frontend/src/components/AdminView.jsx`

**Requirements:**
1. **Backend (`api_usage.py`):**
   - Create a simple registry backed by a JSON file (`C:\Users\eshwa\Repos\R7\data\usage_logs.json`).
   - Create an internal function `log_event(user_id, org_id, event_type, metadata)` that appends an event to this JSON file. Event types: `LOGIN`, `FILE_UPLOAD`, `REPORT_GENERATED`.
   - Create a `GET /usage/stats` endpoint that returns aggregated stats: total logins, total files uploaded, total reports generated. Group these by `org_id`.

2. **Backend Interception:**
   - In `api_analysis.py` (`/upload`), call `log_event` when a file is successfully uploaded. (You can accept `user_id` and `org_id` as form fields or default to 'anonymous').
   - In `api_reports.py` (`/generate`), call `log_event` when a report is queued or generated.

3. **Frontend (`AdminView.jsx`):**
   - In the Admin Dashboard, add a new section "Usage Statistics" above or below the user list.
   - Fetch the stats from `/usage/stats`.
   - Display three prominent stat cards: Total Logins, Total Files Uploaded, Total Reports Generated.
   - If the user is an `org_admin`, filter the stats to only show their organization's totals. If `super_admin`, show a global sum (or broken down by org).
