from collections import Counter
from sqlalchemy.orm import Session, joinedload

from app.models.appointment import Appointment
from app.models.medical_record import MedicalRecord
from app.models.user import User
from app.services.appointment_service import serialize_appointment


def get_dashboard_analytics(db: Session, current_user: User) -> dict:
    """Compute role-scoped dashboard metrics and chart series."""
    appt_query = db.query(Appointment).options(
        joinedload(Appointment.patient), joinedload(Appointment.doctor)
    )
    record_query = db.query(MedicalRecord)

    if current_user.role == "patient":
        appt_query = appt_query.filter(Appointment.patient_id == current_user.id)
        record_query = record_query.filter(MedicalRecord.patient_id == current_user.id)
    elif current_user.role == "doctor":
        appt_query = appt_query.filter(Appointment.doctor_id == current_user.id)
        record_query = record_query.filter(MedicalRecord.doctor_id == current_user.id)

    appointments = appt_query.order_by(Appointment.appointment_date.desc(), Appointment.id.desc()).all()
    status_counts = Counter(a.status for a in appointments)

    date_counts = Counter(a.appointment_date.isoformat() for a in appointments)
    appointments_by_date = [
        {"label": d, "count": date_counts[d]}
        for d in sorted(date_counts.keys())[-7:]
    ]

    status_breakdown = [
        {"name": s, "value": status_counts.get(s, 0)}
        for s in ("pending", "confirmed", "completed", "cancelled")
    ]

    total_doctors = db.query(User).filter(User.role == "doctor", User.is_active.is_(True)).count()
    total_patients = db.query(User).filter(User.role == "patient", User.is_active.is_(True)).count()

    return {
        "total_appointments": len(appointments),
        "pending_appointments": status_counts.get("pending", 0),
        "confirmed_appointments": status_counts.get("confirmed", 0),
        "completed_appointments": status_counts.get("completed", 0),
        "cancelled_appointments": status_counts.get("cancelled", 0),
        "total_doctors": total_doctors,
        "total_patients": total_patients,
        "total_records": record_query.count(),
        "appointments_by_date": appointments_by_date,
        "status_breakdown": status_breakdown,
        "recent_appointments": [serialize_appointment(a) for a in appointments[:5]],
    }
