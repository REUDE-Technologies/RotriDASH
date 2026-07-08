### Task 5: Frontend Template Selector & Graph Config

**Files:**
- Modify: `frontend/src/components/ReportsView.jsx`

**Interfaces:**
- Consumes: `/templates` API.

- [ ] **Step 1: Template UI**
  Add a `select` dropdown in `ReportsView.jsx` to select a saved report template (fetch from `/templates`). Also add a small form/button to save the current configuration as a new template (POST to `/templates`).
- [ ] **Step 2: Graph Configuration UI**
  Add a section below the file uploader to configure graphs. Let the user add up to 5 graphs, specifying an X-axis and Y-axis for each.
- [ ] **Step 3: Update Submission**
  When uploading files to `/reports/generate`, pass the selected `template_id` via the `FormData`. (The backend `api_reports.py` already supports getting `template_id`).
