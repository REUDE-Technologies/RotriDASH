# Task 3 Usage Report

## Status
DONE

## Summary of files changed
- `python/main.py`: Added the `api_usage` router to the FastAPI application.
- `python/api_usage.py`: Created the new usage API with the `log_event` function and the `GET /usage/stats` endpoint backed by the JSON file.
- `python/api_analysis.py`: Updated the `/upload` route to log the `FILE_UPLOAD` event upon successful file upload.
- `python/api_reports.py`: Updated the `/generate` route to log the `REPORT_GENERATED` event when a report is queued.
- `frontend/src/components/AdminView.jsx`: Added the usage statistics section, fetching from `/usage/stats`, computing aggregate data with fallback for super admin vs org admin, and displaying the three stat cards (Logins, Uploads, Reports).
