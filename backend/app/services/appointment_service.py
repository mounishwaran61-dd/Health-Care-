from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.appointment import Appointment
from app.models.user import User
from app.schemas.appointment import AppointmentCreate, AppointmentOut, AppointmentStatusUpdate


def serialize_appointment(appt: Appointment) -> AppointmentOut:
    """Convert an Appointment ORM object to an API response with user names."""
    return AppointmentOut(
        id=appt.id,
        patient_id=appt.patient_id,
        doctor_id=appt.doctor_id,
        patient_name=appt.patient.full_name if appt.patient else "Unknown Patient",
        doctor_name=appt.doctor.full_name if appt.doctor else "Unknown Doctor",
        appointment_date=appt.appointment_date,
        appointment_time=appt.appointment_time,
        status=appt.status,
        reason=appt.reason,
        notes=appt.notes,
        created_at=appt.created_at,
    )


def create_appointment(db: Session, current_user: User, payload: AppointmentCreate) -> AppointmentOut:
    """Book an appointment after validating doctor, patient, and slot availability."""
    if current_user.role == "patient":
        patient_id = current_user.id
    elif current_user.role == "admin":
        if not payload.patient_id:
            raise HTTPException(status_code=400, detail="patient_id is required when booking as admin.")
        patient_id = payload.patient_id
    else:
        raise HTTPException(status_code=403, detail="Doctors cannot book patient appointments.")

    patient = db.query(User).filter(User.id == patient_id, User.role == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient account not found.")

    doctor = db.query(User).filter(User.id == payload.doctor_id, User.role == "doctor", User.is_active.is_(True)).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Selected doctor was not found or is inactive.")

    conflict = (
        db.query(Appointment)
        .filter(
            Appointment.doctor_id == doctor.id,
            Appointment.appointment_date == payload.appointment_date,
            Appointment.appointment_time == payload.appointment_time,
            Appointment.status != "cancelled",
        )
        .first()
    )
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This time slot is already booked for the selected doctor.",
        )

    appt = Appointment(
        patient_id=patient.id,
        doctor_id=doctor.id,
        appointment_date=payload.appointment_date,
        appointment_time=payload.appointment_time,
        status="pending",
        reason=payload.reason.strip(),
        notes=payload.notes,
    )
    db.add(appt)
    db.commit()

    loaded = (
        db.query(Appointment)
        .options(joinedload(Appointment.patient), joinedload(Appointment.doctor))
        .filter(Appointment.id == appt.id)
        .first()
    )
    return serialize_appointment(loaded)


def update_appointment_status(
    db: Session, appointment_id: int, current_user: User, payload: AppointmentStatusUpdate
) -> AppointmentOut:
    """Update appointment status while enforcing role-based transition rules."""
    appt = (
        db.query(Appointment)
        .options(joinedload(Appointment.patient), joinedload(Appointment.doctor))
        .filter(Appointment.id == appointment_id)
        .first()
    )
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    if current_user.role == "patient":
        if appt.patient_id != current_user.id:
            raise HTTPException(status_code=403, detail="You can only modify your own appointments.")
        if payload.status != "cancelled":
            raise HTTPException(status_code=403, detail="Patients can only cancel appointments.")
    elif current_user.role == "doctor":
        if appt.doctor_id != current_user.id:
            raise HTTPException(status_code=403, detail="You can only update appointments assigned to you.")

    if appt.status == "completed" and payload.status == "cancelled":
        raise HTTPException(status_code=400, detail="Completed appointments cannot be cancelled.")

    appt.status = payload.status
    if payload.notes is not None:
        appt.notes = payload.notes

    db.commit()
    db.refresh(appt)
    return serialize_appointment(appt)
