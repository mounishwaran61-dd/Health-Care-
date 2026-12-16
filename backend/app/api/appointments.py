from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.appointment import Appointment
from app.models.user import User
from app.schemas.appointment import AppointmentCreate, AppointmentOut, AppointmentStatusUpdate
from app.services.appointment_service import (
    create_appointment,
    serialize_appointment,
    update_appointment_status,
)

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.get("", response_model=list[AppointmentOut])
def list_appointments(
    status_filter: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Appointment).options(
        joinedload(Appointment.patient), joinedload(Appointment.doctor)
    )
    if current_user.role == "patient":
        query = query.filter(Appointment.patient_id == current_user.id)
    elif current_user.role == "doctor":
        query = query.filter(Appointment.doctor_id == current_user.id)

    if status_filter:
        query = query.filter(Appointment.status == status_filter)

    items = query.order_by(Appointment.appointment_date.desc(), Appointment.id.desc()).all()
    results = [serialize_appointment(a) for a in items]

    if search:
        term = search.strip().lower()
        results = [
            r
            for r in results
            if term in r.patient_name.lower()
            or term in r.doctor_name.lower()
            or term in r.reason.lower()
        ]
    return results


@router.post("", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def book_appointment(
    payload: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_appointment(db, current_user, payload)


@router.patch("/{appointment_id}/status", response_model=AppointmentOut)
def change_appointment_status(
    appointment_id: int,
    payload: AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_appointment_status(db, appointment_id, current_user, payload)


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    if current_user.role != "admin" and appt.patient_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this appointment.")
    db.delete(appt)
    db.commit()
    return None
