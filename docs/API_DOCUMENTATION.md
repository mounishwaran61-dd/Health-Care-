# MediCare API Documentation

Base URL (local): `http://127.0.0.1:8000`  
Interactive Swagger UI: `/docs` | ReDoc: `/redoc`

All protected endpoints expect an HTTP `Authorization: Bearer <token>` header.

## Health Check

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Public | Service metadata & docs link |
| `GET` | `/api/health` | Public | Health & environment check |

## Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `patient` or `doctor` and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate email + password and return JWT |
| `GET` | `/api/auth/me` | Any User | Fetch current authenticated user & role profile |

## Users & Profiles (`/api/users`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/users/doctors` | Any User | List active doctors (supports `?search=`) |
| `GET` | `/api/users/patients` | Admin, Doctor | List patients (supports `?search=`) |
| `GET` | `/api/users` | Admin | List all users (supports `?role=` & `?search=`) |
| `PUT` | `/api/users/profile` | Any User | Update personal and role-specific profile details |
| `PATCH` | `/api/users/{id}/toggle-active` | Admin | Activate or deactivate a user account |

## Appointments (`/api/appointments`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/appointments` | Scoped | List appointments (`?status=` & `?search=`) |
| `POST` | `/api/appointments` | Patient, Admin | Book a consultation (validates slot conflicts -> `409`) |
| `PATCH` | `/api/appointments/{id}/status` | Scoped | Update status (`pending`, `confirmed`, `completed`, `cancelled`) |
| `DELETE` | `/api/appointments/{id}` | Owner / Admin | Delete an appointment |

## Medical Records (`/api/records`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/records` | Scoped | List medical records (`?search=`) |
| `POST` | `/api/records` | Doctor, Admin | Create a diagnosis, vitals, and prescription record |

## Analytics (`/api/analytics`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/analytics/dashboard` | Scoped | Summary counts, trend series, status breakdown, recent visits |
