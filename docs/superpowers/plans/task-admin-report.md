# Task 2 Report

**Status:** DONE

**Summary of files changed:**
- `python/api_admin.py`: Added endpoints for `POST /admin/logo` and `GET /admin/logo/{org_id}` to handle logo uploads. Updated `GET /admin/users` to return users filtered by `org_id` based on the requester's role (`org_admin` or `super_admin`). Updated `update_user_role` to include `org_admin` and `super_admin`. Included missing imports. Updated mock data to include `org_id`.
- `frontend/src/components/AdminView.jsx`: Created an "Organization Settings" tab for `org_admin` and `super_admin` roles to upload a custom logo. Displayed the currently uploaded logo and preview image before saving. Passed `role` and `org_id` parameters to the backend when fetching users. Added dropdown options for `super_admin` and `org_admin`.
- `python/pdf_generator.py`: Updated `cover_page_func` to retrieve the `org_id` from the payload and embed the uploaded logo in the generated PDF if it exists in the data directory.
