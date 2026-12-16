<p align="center">
  <img src="docs/logo.svg" alt="MediCare Logo" width="84" height="84" />
</p>

<h1 align="center">MediCare – Healthcare Management System</h1>

<p align="center">
  A clean, full-stack role-based Healthcare Management System built with <strong>React + Vite + Tailwind CSS</strong> and <strong>Python + FastAPI + SQLAlchemy</strong>.
</p>

<p align="center">
  <a href="https://github.com/mounishwaran61-dd/Health-Care-/actions/workflows/frontend-ci.yml">
    <img src="https://github.com/mounishwaran61-dd/Health-Care-/actions/workflows/frontend-ci.yml/badge.svg" alt="Frontend CI" />
  </a>
  <a href="https://github.com/mounishwaran61-dd/Health-Care-/actions/workflows/backend-ci.yml">
    <img src="https://github.com/mounishwaran61-dd/Health-Care-/actions/workflows/backend-ci.yml/badge.svg" alt="Backend CI" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-teal.svg" alt="MIT License" />
  </a>
</p>

---

## 1. Project Overview

**MediCare** is a modern clinic and patient management web application designed with clean monorepo separation (`frontend/` and `backend/`). It empowers **Patients**, **Doctors**, and **Clinic Administrators** to collaborate through secure JWT authentication, smart appointment scheduling, clinical records, and real-time analytics.

## 2. Problem Statement

Small and mid-sized clinics frequently struggle with fragmented appointment books, paper prescriptions, scheduling conflicts, and lack of role-scoped visibility into patient care history.

## 3. Proposed Solution

MediCare centralizes clinic operations into an intuitive web portal:
- **Patients** browse doctors, book non-conflicting slots, and access prescriptions anytime.
- **Doctors** confirm/complete visits, record vitals and diagnoses, and monitor their consultation load.
- **Admins** oversee patient and doctor directories, clinic analytics, and account status.

## 4. Main Features

- **JWT Authentication & Bcrypt Security**: Registration, login, and protected routes with role-based access control (`admin`, `doctor`, `patient`).
- **Role-Based Dashboards & Analytics**: Interactive Recharts bar and donut visualizations alongside real-time summary metrics.
- **Conflict-Free Appointment Booking**: Prevents double-booking the same doctor at the same date and time (`HTTP 409 Conflict`).
- **Digital Medical Records**: Doctors issue structured diagnoses, vitals, prescriptions, and treatment plans.
- **Search, Filtering & Profile Management**: Instant filtering across appointments, doctors, patients, and medical records, plus editable role profiles.

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | ![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white) ![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white) ![Axios](https://img.shields.io/badge/Axios-1.7-5A29E4) ![Recharts](https://img.shields.io/badge/Recharts-2-22B5BF) |
| **Backend** | ![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white) ![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00) ![Pydantic](https://img.shields.io/badge/Pydantic-v2-E92063) ![JWT](https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens) |
| **Database** | ![SQLite](https://img.shields.io/badge/SQLite-Local_Dev-003B57?logo=sqlite&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Production-4169E1?logo=postgresql&logoColor=white) |
| **DevOps & Hosting** | ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI%2FCD-2088FF?logo=githubactions&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-Deployment-000000?logo=vercel&logoColor=white) |

## 6. Architecture Diagram

```mermaid
flowchart LR
    U[User Browser] -->|HTTPS| FE[React + Vite Frontend on Vercel]
    FE -->|REST JSON + JWT Bearer| BE[FastAPI Backend]
    BE -->|SQLAlchemy ORM| DB[(PostgreSQL Production / SQLite Local)]
    GH[GitHub Repository] -->|Push / PR| GHA[GitHub Actions CI/CD]
    GHA -->|Tests & Build Pass| FE
```

## 7. Complete Folder Structure

```text
Health-Care-/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── appointments/
│   │   │   ├── charts/
│   │   │   ├── common/
│   │   │   └── records/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   └── README.md
├── backend/
│   ├── api/
│   │   └── index.py
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   ├── .env.example
│   ├── Procfile
│   ├── pyproject.toml
│   ├── README.md
│   ├── requirements.txt
│   └── vercel.json
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── WORKFLOW.md
│   └── logo.svg
├── .github/
│   └── workflows/
│       ├── backend-ci.yml
│       ├── deployment.yml
│       └── frontend-ci.yml
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## 8. Installation & Local Setup

### Clone Repository

```bash
git clone https://github.com/mounishwaran61-dd/Health-Care-.git
cd Health-Care-
```

### Backend Setup Commands

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### Frontend Setup Commands

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 9. Environment Variable Configuration

### Backend (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `ENVIRONMENT` | Runtime environment (`development` / `production`) | `development` |
| `SECRET_KEY` | Strong random signing secret for JWT tokens | Generate via `openssl rand -hex 32` |
| `DATABASE_URL` | SQLAlchemy connection URI | `sqlite:///./medicare.db` |
| `CORS_ORIGINS` | Comma-separated allowed frontend URLs | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Base URL of the FastAPI backend | `http://127.0.0.1:8000` |

## 10. Database Setup

- **Local Development**: Uses SQLite (`sqlite:///./medicare.db`) automatically—no extra database server required. Tables are created at startup via SQLAlchemy.
- **Production**: Set `DATABASE_URL` to your managed **Neon** or **Supabase** PostgreSQL connection string (`postgresql+psycopg://...`). See [docs/DATABASE.md](docs/DATABASE.md).

## 11. API Documentation

- Interactive Swagger UI: `http://127.0.0.1:8000/docs`
- Full endpoint reference: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- Architecture & workflow guides: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | [docs/WORKFLOW.md](docs/WORKFLOW.md)

## 12. Screenshots

> Screenshots of the live UI will be added after production deployment verification.

## 13. Deployment

- **Frontend Hosting**: Configured for **Vercel** (`frontend/` root directory, `npm run build`, `dist/` output, SPA rewrites in [frontend/vercel.json](frontend/vercel.json)).
- **Backend Hosting**: Configured for **Vercel Python Serverless** ([backend/api/index.py](backend/api/index.py) + [backend/vercel.json](backend/vercel.json)) and **Render** ([backend/Procfile](backend/Procfile)).
- **CI/CD**: Automated checks in [.github/workflows/](.github/workflows/) block deployment if Pytest or Vite lint/build fail.

## 14. Future Enhancements

- Email / SMS appointment reminders
- Lab report PDF attachments via cloud object storage
- Doctor weekly slot availability calendar and video teleconsultation links

## 15. Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## 16. License & Author

- **License**: [MIT License](LICENSE)
- **Author**: Mounishwaran ([GitHub](https://github.com/mounishwaran61-dd))
