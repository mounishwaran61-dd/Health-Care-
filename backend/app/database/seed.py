import os
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.appointment import Appointment
from app.models.medical_record import MedicalRecord
from app.models.user import DoctorProfile, PatientProfile, User


def seed_demo_data(db: Session) -> None:
    """Populate initial sample clinic data when the database is empty."""
    if db.query(User).first() is not None:
        return

    demo_secret = os.getenv("SEED_DEMO_PASSWORD", "MediCareDemo123!")

    admin = User(
        full_name="Clinic Administrator",
        email="admin@medicare.com",
        hashed_password=hash_password(demo_secret),
        role="admin",
        phone="+1-555-0100",
    )
    doc1 = User(
        full_name="Dr. Maya Lin",
        email="maya.lin@medicare.com",
        hashed_password=hash_password(demo_secret),
        role="doctor",
        phone="+1-555-0101",
    )
    doc2 = User(
        full_name="Dr. Ethan Brooks",
        email="ethan.brooks@medicare.com",
        hashed_password=hash_password(demo_secret),
        role="doctor",
        phone="+1-555-0102",
    )
    patient1 = User(
        full_name="Jordan Taylor",
        email="jordan.taylor@medicare.com",
        hashed_password=hash_password(demo_secret),
        role="patient",
        phone="+1-555-0201",
    )
    patient2 = User(
        full_name="Priya Nair",
        email="priya.nair@medicare.com",
        hashed_password=hash_password(demo_secret),
        role="patient",
        phone="+1-555-0202",
    )

    db.add_all([admin, doc1, doc2, patient1, patient2])
    db.flush()

    db.add_all(
        [
            DoctorProfile(
                user_id=doc1.id,
                specialization="Cardiology",
                license_number="MC-CARD-101",
                experience_years=9,
                consultation_fee=120.0,
                available_days="Mon,Tue,Wed,Fri",
                bio="Preventive cardiology specialist focused on long-term heart wellness.",
            ),
            DoctorProfile(
                user_id=doc2.id,
                specialization="General Medicine",
                license_number="MC-GEN-204",
                experience_years=6,
                consultation_fee=80.0,
                available_days="Mon,Tue,Thu,Fri",
                bio="Primary care physician dedicated to family health and acute diagnostics.",
            ),
            PatientProfile(
                user_id=patient1.id,
                gender="Non-binary",
                blood_group="O+",
                allergies="Penicillin",
                emergency_contact="+1-555-0991",
            ),
            PatientProfile(
                user_id=patient2.id,
                gender="Female",
                blood_group="A+",
                allergies="None",
                emergency_contact="+1-555-0992",
            ),
        ]
    )

    today = date.today()
    appts = [
        Appointment(
            patient_id=patient1.id,
            doctor_id=doc1.id,
            appointment_date=today,
            appointment_time="10:00",
            status="confirmed",
            reason="Annual cardiovascular checkup",
        ),
        Appointment(
            patient_id=patient2.id,
            doctor_id=doc2.id,
            appointment_date=today + timedelta(days=1),
            appointment_time="11:30",
            status="pending",
            reason="Seasonal flu evaluation",
        ),
        Appointment(
            patient_id=patient1.id,
            doctor_id=doc2.id,
            appointment_date=today - timedelta(days=3),
            appointment_time="09:30",
            status="completed",
            reason="Routine blood pressure follow-up",
        ),
    ]
    db.add_all(appts)
    db.flush()

    db.add(
        MedicalRecord(
            patient_id=patient1.id,
            doctor_id=doc2.id,
            appointment_id=appts[2].id,
            diagnosis="Mild Essential Hypertension (Controlled)",
            prescription="Continue low-sodium diet; Vitamin D3 1000 IU daily",
            treatment_plan="Monitor home blood pressure twice weekly and return in 3 months.",
            vitals="BP: 124/80 mmHg, HR: 70 bpm, Temp: 98.4 F",
            record_date=today - timedelta(days=3),
        )
    )
    db.commit()
