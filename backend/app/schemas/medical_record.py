from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field


class MedicalRecordCreate(BaseModel):
    patient_id: int
    appointment_id: int | None = None
    diagnosis: str = Field(..., min_length=2, max_length=255)
    prescription: str = Field(..., min_length=2)
    treatment_plan: str | None = None
    vitals: str | None = Field(default=None, max_length=255)
    record_date: date


class MedicalRecordOut(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    appointment_id: int | None = None
    patient_name: str
    doctor_name: str
    diagnosis: str
    prescription: str
    treatment_plan: str | None = None
    vitals: str | None = None
    record_date: date
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
