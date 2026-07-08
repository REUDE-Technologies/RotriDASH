# Task 3: Batch ZIP Download

**Objective:** Allow downloading multiple selected reports as a ZIP file.

**Files to Modify:**
- `python/api_reports.py`
- `frontend/src/components/ReportHistory.jsx`

**Requirements:**
1. **Backend (`api_reports.py`)**:
   - Create a Pydantic model `BatchDownloadRequest` with a single field `task_ids: List[str]`.
   - Create endpoint `POST /reports/download-batch` that accepts `BatchDownloadRequest`.
   - Inside the endpoint, read the `HISTORY_FILE` to find the `pdf_path` and `original_filename` for each `task_id`.
   - Create a temporary ZIP file in `TEMP_DIR` using `zipfile.ZipFile`.
   - Add each found PDF into the ZIP file. Name the files inside the zip intuitively (e.g. `Report_{original_filename}.pdf`). Make sure to handle name collisions if multiple files have the same `original_filename`.
   - Return the ZIP file using `FileResponse`, setting `media_type="application/zip"` and `filename="batch_reports.zip"`.
   
2. **Frontend (`ReportHistory.jsx`)**:
   - Wire up the "Download Selected as ZIP" button (which was created in Task 2).
   - On click, it should send a `POST` request to `/reports/download-batch` with the body `JSON.stringify({ task_ids: selectedIds })`.
   - Ensure the fetch requests the blob correctly (e.g. `res.blob()`).
   - Create a temporary URL with `window.URL.createObjectURL(blob)` and trigger the download of `batch_reports.zip`.
   - Disable the button when `selectedIds.length === 0` or while the request is pending.
