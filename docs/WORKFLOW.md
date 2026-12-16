# Development & Deployment Workflow

## 1. Monorepo Separation

`frontend/` and `backend/` are strictly separated:
- `frontend/`: React + Vite + Tailwind CSS SPA communicating over JSON REST APIs.
- `backend/`: FastAPI + SQLAlchemy + Pydantic REST API with independent dependencies and test suite.

## 2. Git & Conventional Commits

Every tested milestone is committed to `main` using Conventional Commits:
- `feat:` – New features
- `fix:` – Bug fixes
- `test:` – Test additions or test isolation updates
- `docs:` – Architecture, API, database, and README documentation
- `chore:` – Repository setup, CI/CD, and deployment config

## 3. Continuous Integration (GitHub Actions)

- **Frontend CI** (`.github/workflows/frontend-ci.yml`): Runs `npm ci`, `npm run lint`, and `npm run build` on every push to `main` and every pull request.
- **Backend CI** (`.github/workflows/backend-ci.yml`): Installs Python dependencies, verifies FastAPI app imports, and runs `pytest -v`.
- **Deployment Gate** (`.github/workflows/deployment.yml`): Runs both test/build suites in `quality-gate` before allowing automated Vercel deployment.

## 4. Production Deployment

- **Frontend**: Vercel project with Root Directory `frontend`, build command `npm run build`, output directory `dist`, and `VITE_API_BASE_URL` pointing to the deployed backend.
- **Backend**: Deployed as a Python FastAPI service (`backend/api/index.py` for Vercel Python Serverless or `Procfile` for Render) connected to managed PostgreSQL via `DATABASE_URL`.
