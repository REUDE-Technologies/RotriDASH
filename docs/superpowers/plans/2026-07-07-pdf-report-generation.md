# PDF Report Generation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement full PDF report generation (with cover, TOC, embedded tables/charts), report templates CRUD, and batch generation queue.

**Architecture:** We will adapt the legacy `report_pdf.py` (which heavily relied on Streamlit `st.session_state`) into a stateless pure-Python module (`pdf_generator.py`) that accepts structured Pydantic models. We will add FastAPI endpoints for Template CRUD (stored in a local JSON for now, matching the legacy `multi_report_settings.json` approach), and update `ReportsView.jsx` to include template selection and batch queue management.

**Tech Stack:** FastAPI, ReportLab (backend), React, Tailwind (frontend).

## Global Constraints

- Do not use Streamlit (`import streamlit as st` or `st.session_state`) in any of the new backend code.
- Chart generation for the PDF must be done backend-side (since we can't easily capture React Recharts to PDF from the server). We will use `plotly` and `kaleido` (or `matplotlib`) for server-side chart rendering to embed in the PDF, mirroring the legacy approach.
- The legacy `report_pdf.py` is 1400 lines; we will extract the core PDF building blocks (Cover, TOC, Tables, Graphs) and construct a simplified, robust generator.

---

### Task 1: Backend Dependencies & PDF Generator Scaffolding

**Files:**
- Modify: `python/requirements.txt`
- Create: `python/pdf_generator.py`

**Interfaces:**
- Consumes: Raw CSV data.
- Produces: A generated PDF file path.

- [ ] **Step 1: Update requirements**
  Add `reportlab`, `plotly`, `kaleido` to `python/requirements.txt`.
- [ ] **Step 2: Create PDF Generator stub**
  Create `python/pdf_generator.py` with a simple function `generate_pdf(data_df, report_config, output_path)` that uses `reportlab.platypus` to create a basic PDF with a title.
- [ ] **Step 3: Update `api_reports.py`**
  Modify the `_run_report` function in `api_reports.py` to call `generate_pdf` instead of the hardcoded mock PDF string.

---

### Task 2: Implement PDF Cover, TOC, and Data Table

**Files:**
- Modify: `python/pdf_generator.py`
- Modify: `python/api_reports.py`

**Interfaces:**
- Consumes: DataFrame from the uploaded file.

- [ ] **Step 1: Add Cover Page logic**
  Implement `reportlab` PageTemplate for the cover page, including the company name and logo if provided in the config.
- [ ] **Step 2: Add Table of Contents**
  Add a simple TOC mechanism (or just rely on bookmarks).
- [ ] **Step 3: Add Data Table**
  Process the dataframe to generate the Sorted Performance Table (using `reportlab.platypus.Table`) and append it to the PDF flowables.

---

### Task 3: Server-side Graph Rendering for PDF

**Files:**
- Modify: `python/pdf_generator.py`

**Interfaces:**
- Consumes: Graph configurations (X-axis, Y-axes).

- [ ] **Step 1: Plotly to Image**
  Write a helper function using `plotly.graph_objects` to generate a static image (PNG bytes) of a chart based on the provided configuration (e.g., Throttle vs Thrust).
- [ ] **Step 2: Embed Images in PDF**
  Convert the PNG bytes to `reportlab.platypus.Image` and append them to the PDF document flowables.

---

### Task 4: Report Templates API

**Files:**
- Create: `python/api_templates.py`
- Modify: `python/main.py`

**Interfaces:**
- Produces: Endpoints `GET /templates`, `POST /templates`, `PUT /templates/{id}`, `DELETE /templates/{id}`.

- [ ] **Step 1: Create Template endpoints**
  Implement simple CRUD for report templates (saving to a local `templates.json` file to mirror the legacy system without needing immediate DB schema migrations).
- [ ] **Step 2: Register Router**
  Include `api_templates.router` in `python/main.py`.

---

### Task 5: Frontend Template Selector & Graph Config

**Files:**
- Modify: `frontend/src/components/ReportsView.jsx`

**Interfaces:**
- Consumes: `/templates` API.

- [ ] **Step 1: Template UI**
  Add a dropdown in `ReportsView.jsx` to select a saved report template, and a "Save Template" button to save current settings.
- [ ] **Step 2: Graph Configuration UI**
  Add a section to configure up to 5 graphs (selecting X and Y axes) to be included in the report. Pass these settings as JSON in the `/reports/generate` FormData.

---

### Task 6: Batch Generation Queue (Frontend)

**Files:**
- Modify: `frontend/src/components/ReportsView.jsx`

**Interfaces:**
- Consumes: Multiple files, one template.

- [ ] **Step 1: Play/Stop Queue UI**
  Modify the `handleGenerateReport` logic to handle multiple files sequentially. Show a progress list (e.g., "File 1: Completed", "File 2: Processing...").
- [ ] **Step 2: ZIP Download**
  If multiple files are processed, either download them one by one or (ideally) add an endpoint to zip the completed PDFs and download the ZIP.
