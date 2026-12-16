from app.models.appointment import Appointment
from app.models.medical_record import MedicalRecord
from app.models.user import DoctorProfile, PatientProfile, User

__all__ = ["User", "DoctorProfile", "PatientProfile", "Appointment", "MedicalRecord"]
