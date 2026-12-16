from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class AppointmentCreate(BaseModel):
    doctor_id: int
    patient_id: int | None = None
    appointment_date: date
    appointment_time: str = Field(..., min_length=3, max_length=20)
    reason: str = Field(..., min_length=3, max_length=255)
    notes: str | None = None


class AppointmentStatusUpdate(BaseModel):
    status: Literal["pending", "confirmed", "completed", "cancelled"]
    notes: str | None = None


class AppointmentOut(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    patient_name: str
    doctor_name: str
    appointment_date: date
    appointment_time: str
    status: str
    reason: str
    notes: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
