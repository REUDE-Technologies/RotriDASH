# Admin Dashboards Migration Plan

This document outlines the steps to implement the missing Admin Dashboard functionality.

## Overview
Currently, `AdminView.jsx` is a static UI with hardcoded mock data. We will implement a backend API in FastAPI to manage a registry of users, and wire the React frontend to perform real CRUD operations for user approval, role assignment, and deletion.

## Task 1: Backend Admin Endpoints (`api_admin.py`)
- **Objective:** Provide a persistent (JSON-backed) registry of users and endpoints to manage them.
- **Details:**
  - Update `frontend/vite.config.js` to proxy `/admin` to FastAPI (`http://127.0.0.1:8000`).
  - Create `python/api_admin.py`. Initialize it with a JSON file `admin_users.json`. If it doesn't exist, seed it with 3 mock users.
  - Endpoints to implement:
    - `GET /admin/users`: Returns the list of all users.
    - `PUT /admin/users/{user_id}/status`: Updates a user's status (`active`, `rejected`, etc.).
    - `PUT /admin/users/{user_id}/role`: Updates a user's role (`admin`, `editor`, `viewer`, etc.).
    - `DELETE /admin/users/{user_id}`: Removes a user.
  - Register this new router in `python/main.py`.

## Task 2: Frontend Admin Operations (`AdminView.jsx`)
- **Objective:** Wire the static UI to the new backend endpoints.
- **Details:**
  - Remove the hardcoded `setTimeout` mock data. Fetch from `GET /admin/users` in `useEffect`.
  - Wire up the "Approve" (check) and "Reject" (x) buttons for `pending` users to call `PUT /admin/users/{id}/status`.
  - Add a "Delete" option (perhaps replace the `MoreVertical` dots with a Trash icon, or add a delete button) that calls `DELETE /admin/users/{id}`.
  - Make the "Role" column interactive for active users: a small dropdown `<select>` to change between `viewer`, `editor`, and `admin`, which calls `PUT /admin/users/{id}/role`.
  - Keep the existing name/email text search filtering.

## Execution
We will dispatch subagents for Task 1 and Task 2 sequentially.
