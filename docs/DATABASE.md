# Database Schema & Configuration

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| DOCTOR_PROFILES : has
    USERS ||--o| PATIENT_PROFILES : has
    USERS ||--o{ APPOINTMENTS : books_or_attends
    USERS ||--o{ MEDICAL_RECORDS : receives_or_writes
    APPOINTMENTS ||--o{ MEDICAL_RECORDS : generates

    USERS {
        int id PK
        string full_name
        string email UK
        string hashed_password
        string role
        string phone
        bool is_active
        datetime created_at
    }

    DOCTOR_PROFILES {
        int id PK
        int user_id FK
        string specialization
        string license_number UK
        int experience_years
        float consultation_fee
        string available_days
        text bio
    }

    PATIENT_PROFILES {
        int id PK
        int user_id FK
        string date_of_birth
        string gender
        string blood_group
        string address
        string emergency_contact
        text allergies
    }

    APPOINTMENTS {
        int id PK
        int patient_id FK
        int doctor_id FK
        date appointment_date
        string appointment_time
        string status
        string reason
        text notes
        datetime created_at
    }

    MEDICAL_RECORDS {
        int id PK
        int patient_id FK
        int doctor_id FK
        int appointment_id FK
        string diagnosis
        text prescription
        text treatment_plan
        string vitals
        date record_date
        datetime created_at
    }
```

## 2. Environments

- **Local Development (`SQLite`)**:
  Set `DATABASE_URL=sqlite:///./medicare.db` in `backend/.env`. Tables and sample clinic records are created automatically on startup when `ENVIRONMENT=development`.
- **Production (`PostgreSQL`)**:
  Set `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require` (Neon or Supabase). `app/core/config.py` automatically normalizes `postgres://` and `postgresql://` URLs to use `psycopg` v3.
