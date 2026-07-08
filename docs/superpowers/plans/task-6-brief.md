### Task 6: Batch Generation Queue (Frontend)

**Files:**
- Modify: `frontend/src/components/ReportsView.jsx`

**Interfaces:**
- Consumes: Multiple files, one template.

- [ ] **Step 1: Play/Stop Queue UI**
  Modify the `handleGenerateReport` logic in `ReportsView.jsx` to handle multiple files sequentially. Right now it sends all files in one request. We need to iterate over `files` array, send one request per file, and track the progress of each (e.g. Pending, Processing, Completed, Failed).
  Display this queue in the UI so the user can see progress on each report.
- [ ] **Step 2: Individual Downloads**
  Instead of a single "Download PDF Report" button, provide a download link/button next to each completed file in the queue list.
