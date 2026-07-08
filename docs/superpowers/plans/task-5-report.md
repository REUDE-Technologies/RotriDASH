# Task 5 Report

**Status:** DONE

**Files Changed:**
- `frontend/src/components/ReportsView.jsx`: Added frontend components for template selection, template saving, and graph configuration. Form data now includes `template_id` when a template is selected. Fetches templates from `/templates` and posts to `/templates` when saving.

**Test Summary:**
- UI changes correctly render and handle state updates for up to 5 graphs. `FormData` correctly appends `template_id` during submission.
