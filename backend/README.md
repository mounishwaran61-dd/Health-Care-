# MediCare Backend

FastAPI + SQLAlchemy + JWT REST API for **MediCare – Healthcare Management System**.

## Local Setup

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

API interactive documentation is available at `http://127.0.0.1:8000/docs`.

## Running Tests

```bash
cd backend
pytest -v
```
