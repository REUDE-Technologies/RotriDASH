# RotriDASH Reference

Code-only snapshot of the RotriDASH Streamlit webapp (cloned from `multi_file/`).

## Included

- Python application modules (`.py`)
- `requirements.txt`, Docker / nginx / Postgres configs
- `.streamlit/` config
- UI and report assets (`Logo.png`, cover images, `report_assets/`, `Dashboard_detail_page_image/`)

## Excluded

- `.git`, virtual environments, `__pycache__`
- `.env` and runtime data (`org_logos/`)
- Internship / orientation markdown docs and test spreadsheets

## Local run

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file (see `config.py` / `auth.py` for variables). Example:

```
AUTH_BACKEND=local_pg
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/streamlitapp
```

Seed an admin account:

```bash
python seed_admin.py
```

Start the app:

```bash
streamlit run app.py
```

## Docker

```bash
docker compose up --build
```
