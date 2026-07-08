# Task 1: Backend Admin Endpoints (`api_admin.py`)

**Objective:** Provide a persistent registry of users and endpoints to manage them.

**Files to Modify/Create:**
- `frontend/vite.config.js`
- `python/api_admin.py` (New)
- `python/main.py`

**Requirements:**
1. **Update `vite.config.js`**:
   - Change the proxy for `'/admin'` to point to `target: 'http://127.0.0.1:8000'` instead of `http://localhost:4000`.

2. **Create `python/api_admin.py`**:
   - Create a FastAPI router with `prefix="/admin"`.
   - Maintain a JSON file (`temp_uploads/admin_users.json`) to persist users.
   - If the file doesn't exist, create it with these initial users:
     ```json
     [
       { "id": 1, "name": "Admin User", "email": "admin@rotridash.com", "role": "admin", "status": "active", "joined": "2025-01-10" },
       { "id": 2, "name": "Jane Engineer", "email": "jane@rotridash.com", "role": "editor", "status": "active", "joined": "2025-02-15" },
       { "id": 3, "name": "Guest Viewer", "email": "guest@rotridash.com", "role": "viewer", "status": "pending", "joined": "2025-07-06" }
     ]
     ```
   - Endpoints:
     - `GET /admin/users`: Return the list of users.
     - `PUT /admin/users/{user_id}/status`: Accept a JSON body `{"status": "active"|"rejected"}`. Update the user and save the file. Return the updated user.
     - `PUT /admin/users/{user_id}/role`: Accept a JSON body `{"role": "viewer"|"editor"|"admin"}`. Update the user and save the file. Return the updated user.
     - `DELETE /admin/users/{user_id}`: Remove the user from the list and save the file. Return success.

3. **Register Router in `python/main.py`**:
   - Import `api_admin`.
   - Add `app.include_router(api_admin.router)`.
