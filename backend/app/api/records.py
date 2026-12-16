from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.deps import get_current_user, require_roles
from app.database.session import get_db
from app.models.medical_record import MedicalRecord
from app.models.user import User
from app.schemas.medical_record import MedicalRecordCreate, MedicalRecordOut

router = APIRouter(prefix="/records", tags=["Medical Records"])


def serialize_record(rec: MedicalRecord) -> MedicalRecordOut:
    return MedicalRecordOut(
        id=rec.id,
        patient_id=rec.patient_id,
        doctor_id=rec.doctor_id,
        appointment_id=rec.appointment_id,
        patient_name=rec.patient.full_name if rec.patient else "Unknown Patient",
        doctor_name=rec.doctor.full_name if rec.doctor else "Unknown Doctor",
        diagnosis=rec.diagnosis,
        prescription=rec.prescription,
        treatment_plan=rec.treatment_plan,
        vitals=rec.vitals,
        record_date=rec.record_date,
        created_at=rec.created_at,
    )


@router.get("", response_model=list[MedicalRecordOut])
def list_records(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(MedicalRecord).options(
        joinedload(MedicalRecord.patient), joinedload(MedicalRecord.doctor)
    )
    if current_user.role == "patient":
        query = query.filter(MedicalRecord.patient_id == current_user.id)
    elif current_user.role == "doctor":
        query = query.filter(MedicalRecord.doctor_id == current_user.id)

    items = query.order_by(MedicalRecord.record_date.desc(), MedicalRecord.id.desc()).all()
    results = [serialize_record(r) for r in items]

    if search:
        term = search.strip().lower()
        results = [
            r
            for r in results
            if term in r.diagnosis.lower()
            or term in r.patient_name.lower()
            or term in r.doctor_name.lower()
        ]
    return results


@router.post("", response_model=MedicalRecordOut, status_code=status.HTTP_201_CREATED)
def create_record(
    payload: MedicalRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("doctor", "admin")),
):
    patient = db.query(User).filter(User.id == payload.patient_id, User.role == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    rec = MedicalRecord(
        patient_id=patient.id,
        doctor_id=current_user.id,
        appointment_id=payload.appointment_id,
        diagnosis=payload.diagnosis.strip(),
        prescription=payload.prescription.strip(),
        treatment_plan=payload.treatment_plan,
        vitals=payload.vitals,
        record_date=payload.record_date,
    )
    db.add(rec)
    db.commit()

    loaded = (
        db.query(MedicalRecord)
        .options(joinedload(MedicalRecord.patient), joinedload(MedicalRecord.doctor))
        .filter(MedicalRecord.id == rec.id)
        .first()
    )
    return serialize_record(loaded)
