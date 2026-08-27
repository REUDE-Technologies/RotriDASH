# RotriDASH (Streamlit)

Production Streamlit build of RotriDASH — Decision Analytics & Support Hub.

## Local run

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Create a .env file:

```
AUTH_BACKEND=local_pg
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/streamlitapp
```

Seed admin:

```bash
python seed_admin.py
```

Start app:

```bash
streamlit run app.py
```

## Docker

```bash
docker compose up --build
```
