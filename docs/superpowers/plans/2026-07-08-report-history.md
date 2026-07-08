# Report History Migration Plan

This document outlines the steps to implement the "Report History" feature from the Streamlit gap analysis.

## Overview
Currently, `ReportsView.jsx` handles uploading files and generating reports, but there is no persistent history view. We need a backend registry of generated reports, a new frontend page with filtering/bulk-selection, and a backend endpoint to zip multiple reports.

## Task 1: Backend Registry (`api_reports.py`)
- **Objective:** Track generated reports persistently so they can be fetched later.
- **Details:**
  - Create a simple JSON-backed registry (e.g., `report_history.json`) or in-memory list (with file persistence) to store metadata when a report is successfully generated.
  - Metadata should include: `task_id`, `original_filename`, `template_name`, `timestamp` (IST format or ISO), `pdf_path`.
  - Update `_run_report` to save this metadata upon success.
  - Create endpoint `GET /reports/history` returning this list.

## Task 2: Frontend Report History Page (`ReportHistory.jsx`)
- **Objective:** Create the UI to view, filter, and select past reports.
- **Details:**
  - Create `frontend/src/pages/ReportHistory.jsx`.
  - Add to `App.jsx` routing (e.g., `/history`).
  - Update `Sidebar.jsx`: 
    - "Generate Reports" -> `/reports`
    - "Report History" -> `/history`
  - Fetch data from `GET /reports/history`.
  - Implement a Date Range filter (From / To).
  - Implement checkboxes per row (with a Select All checkbox in the header).
  - Show badges for `[PDF]` availability.
  - Add single download buttons that link to the existing `/reports/download/{task_id}`.

## Task 3: Batch ZIP Download
- **Objective:** Allow downloading multiple selected reports as a ZIP file.
- **Details:**
  - Backend: Create endpoint `POST /reports/download-batch` accepting `{"task_ids": ["id1", "id2"]}`.
  - Backend: Use Python's `zipfile` module to package the PDFs in a temporary ZIP and return as `FileResponse(media_type="application/zip")`.
  - Frontend: Wire up a "Download Selected as ZIP" button in `ReportHistory.jsx` to this endpoint.

## Execution
We will dispatch subagents for each task sequentially.
