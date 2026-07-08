# Task 3: Batch ZIP Download Report

**1. Status:** DONE

**2. Summary of files changed:**
- `python/api_reports.py`: Added `zipfile` and `BaseModel` from `pydantic` imports. Created `BatchDownloadRequest` class and a new POST endpoint `/reports/download-batch`. The endpoint creates a zip archive in `TEMP_DIR`, fetches the PDFs corresponding to the selected `task_ids` from the history JSON, gracefully handles filename collisions inside the zip, and returns the zip archive using `FileResponse`.
- `frontend/src/components/ReportHistory.jsx`: Updated the `downloadZip` function to make a POST request to `/reports/download-batch` with the selected IDs, fetch the resulting blob, and trigger a browser download for `batch_reports.zip`. Added an `isDownloading` state to disable the button during the download process and provide visual feedback.

**3. Test summary:**
- Code was implemented directly without a test environment. Manual verification is required: navigate to the Report History page, select one or more reports, click "Download Selected as ZIP", and verify that a ZIP file is downloaded containing the correct PDFs with proper naming (e.g. `Report_flight_data.pdf`).
