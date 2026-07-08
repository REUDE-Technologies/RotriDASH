# Task 2: Frontend Report History Page (`ReportHistory.jsx`)

**Objective:** Create the UI to view, filter, and select past reports.

**Files to Modify/Create:**
- Create: `frontend/src/components/ReportHistory.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/components/Sidebar.jsx`

**Requirements:**
1. **Create `ReportHistory.jsx`:**
   - Fetch data from `GET /reports/history` on mount and display it in a table/list.
   - Display columns/info: Date (formatted from `timestamp`), File (`original_filename`), Template (`template_name`).
   - Add a "Download PDF" button/link for each row that points to `/reports/download/{task_id}`.
   - Add a checkbox for each row to select it, and a "Select All" checkbox in the header.
   - Add a Date Range filter with "From" and "To" date inputs to filter the displayed list.
   - Add a primary "Download Selected as ZIP" button (just log the selected task IDs to console for now, we will wire it up in Task 3).
2. **Update `App.jsx`:**
   - Import `ReportHistory` and add `<Route path="history" element={<ReportHistory />} />` inside the `<Layout>` routes.
3. **Update `Sidebar.jsx`:**
   - Update the "Report History" link to point to `to="/history"`.
   - Update the "Generate Reports" link (which currently points to `/reports`) to just be labeled "Generate Reports" (it's currently labeled "Report History", change the label). Wait, let's just add a new NavLink for "Generate Reports" pointing to `/reports` and make sure "Report History" points to `/history`.
   
   Look at `Sidebar.jsx`:
   ```javascript
        <NavLink 
          to="/reports"
          className={...}
        >
          <FileText className="w-5 h-5" />
          <span>Report History</span>
        </NavLink>
   ```
   Change that to `<span>Generate Reports</span>`. Then duplicate it, change `to="/history"` and label it `<span>Report History</span>`.
