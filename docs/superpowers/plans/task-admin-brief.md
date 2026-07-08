# Task 2: Organization Admin Dashboard & Logo Upload

**Objective:** Implement organization-scoped views for Org Admins and allow them to upload a custom PDF cover logo.

**Files to modify:**
- `python/api_admin.py`
- `python/pdf_generator.py` (if logo needs to be injected into the PDF)
- `frontend/src/components/AdminView.jsx`

**Requirements:**
1. **Backend (`api_admin.py`):**
   - In `GET /admin/users`, if the requester (via a mock `currentUser` parameter or header) is an `org_admin`, filter the returned users so they only see users with the same `org_id` as themselves. If `super_admin`, return all.
   - Create a `POST /admin/logo` endpoint that accepts an image file upload. Save this logo to a known location (e.g. `C:\Users\eshwa\Repos\R7\data\logos\{org_id}_logo.png`).
   - Create a `GET /admin/logo/{org_id}` endpoint to serve the logo image back to the frontend (so they can preview it).

2. **Backend (`pdf_generator.py`):**
   - When generating a PDF, check if the generating user's org has a custom logo in `C:\Users\eshwa\Repos\R7\data\logos\`. If so, use it on the Cover Page instead of the default logo. (Assume the `/reports/generate` payload contains the `org_id`, or fall back gracefully).

3. **Frontend (`AdminView.jsx`):**
   - Add a new "Organization Settings" tab or section for `org_admin` and `super_admin`.
   - In this section, provide a file input to upload a logo image (PNG/JPG).
   - Display a preview of the currently uploaded logo (fetch from `/admin/logo/{currentUser.org_id}`).
   - Ensure the User Management table correctly reflects the scoped view (only org members).
