### Task 4: Report Templates API

**Files:**
- Create: `python/api_templates.py`
- Modify: `python/main.py`

**Interfaces:**
- Produces: Endpoints `GET /templates`, `POST /templates`, `PUT /templates/{id}`, `DELETE /templates/{id}`.

- [ ] **Step 1: Create Template endpoints**
  Create `python/api_templates.py`. Implement simple CRUD for report templates (saving to a local `templates.json` file). The templates should contain a name, description, and some graph configuration settings (like which X-axis or Y-axes to plot). Use Pydantic models.
- [ ] **Step 2: Register Router**
  Include `api_templates.router` in `python/main.py` under the `/api` or root path.
- [ ] **Step 3: Update api_reports.py (optional)**
  Make sure `api_reports.py` is capable of receiving template data if it isn't already.
