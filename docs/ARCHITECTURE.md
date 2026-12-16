# MediCare – System Architecture

## 1. Overview

**MediCare** is a full-stack Healthcare Management System built as a clean monorepo with strictly separated `frontend/` and `backend/` applications. It supports three user roles—**Admin**, **Doctor**, and **Patient**—with role-based access control (RBAC), appointment scheduling, medical records, profile management, and analytics dashboards.

## 2. High-Level Architecture

```mermaid
flowchart LR
    U[User Browser] -->|HTTPS| FE[React + Vite Frontend on Vercel]
    FE -->|REST JSON + JWT Bearer| BE[FastAPI Backend]
    BE -->|SQLAlchemy ORM| DB[(PostgreSQL Production / SQLite Local)]
    GH[GitHub Repository] -->|CI/CD| GHA[GitHub Actions]
    GHA -->|Auto Deploy| FE
    GHA -->|Auto Deploy| BE
```

## 3. Component Responsibilities

### Frontend (`frontend/`)
- **Framework**: React 18 + Vite (JavaScript)
- **Styling**: Tailwind CSS with a clean clinical palette (teal/slate/emerald accents)
- **Routing**: React Router DOM with protected role-based routes
- **State & Auth**: `AuthContext` storing authenticated user info and JWT token
- **Networking**: Axios client (`src/services/api.js`) with automatic `Authorization: Bearer <token>` injection and 401 handling
- **Data Visualization**: Recharts for appointment trends, status distribution, and specialization analytics

### Backend (`backend/`)
- **Framework**: FastAPI with automatic OpenAPI docs (`/docs`, `/redoc`)
- **Validation**: Pydantic v2 schemas separating request/response contracts from ORM models
- **Security**: `passlib` (bcrypt) password hashing and `PyJWT` / `python-jose` JWT access tokens
- **Database Layer**: SQLAlchemy 2.0 supporting SQLite locally (`sqlite:///./medicare.db`) and PostgreSQL in production (`postgresql+psycopg://...`)
- **Service Layer**: Dedicated business logic modules (`auth_service.py`, `appointment_service.py`, `analytics_service.py`)

## 4. Role-Based Access Control (RBAC)

| Capability | Admin | Doctor | Patient |
| :--- | :---: | :---: | :---: |
| Manage all users & doctors | Yes | Read doctors | Read doctors |
| View all patients | Yes | Assigned/All | Own profile |
| Book appointments | Yes | No | Yes |
| Confirm / Complete appointments | Yes | Assigned only | Cancel own |
| Create medical records | Yes | Yes | No |
| View medical records | All | Created / Assigned | Own records |
| View system analytics | Full | Doctor metrics | Patient metrics |

## 5. Deployment Strategy

- **Frontend**: Deployed on **Vercel** with Root Directory set to `frontend`, Vite build (`npm run build`), output directory `dist`, and `VITE_API_BASE_URL` pointing to the live backend API.
- **Backend**: Deployed as an independent Python service (Vercel Python Serverless or Render Web Service) with `DATABASE_URL`, `SECRET_KEY`, and `CORS_ORIGINS` configured securely via environment variables.
- **Database**: Managed **PostgreSQL** (Neon or Supabase) in production; SQLite in local development for zero-friction onboarding.
