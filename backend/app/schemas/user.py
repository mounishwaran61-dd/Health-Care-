from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class DoctorProfileOut(BaseModel):
    id: int
    specialization: str
    license_number: str
    experience_years: int
    consultation_fee: float
    available_days: str
    bio: str | None = None

    model_config = ConfigDict(from_attributes=True)


class PatientProfileOut(BaseModel):
    id: int
    date_of_birth: str | None = None
    gender: str | None = None
    blood_group: str | None = None
    address: str | None = None
    emergency_contact: str | None = None
    allergies: str | None = None

    model_config = ConfigDict(from_attributes=True)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    phone: str | None = None
    is_active: bool
    created_at: datetime
    doctor_profile: DoctorProfileOut | None = None
    patient_profile: PatientProfileOut | None = None

    model_config = ConfigDict(from_attributes=True)


class ProfileUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=30)

    # Patient fields
    date_of_birth: str | None = None
    gender: str | None = None
    blood_group: str | None = None
    address: str | None = None
    emergency_contact: str | None = None
    allergies: str | None = None

    # Doctor fields
    specialization: str | None = None
    experience_years: int | None = Field(default=None, ge=0, le=70)
    consultation_fee: float | None = Field(default=None, ge=0)
    available_days: str | None = None
    bio: str | None = None
