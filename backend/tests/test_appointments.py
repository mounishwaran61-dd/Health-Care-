from datetime import date, timedelta
from tests.conftest import auth_headers


def test_patient_books_and_doctor_confirms_appointment(client, seeded_users):
    patient_headers = auth_headers(client, "patient@example.com")
    doctor_headers = auth_headers(client, "doctor@example.com")
    doctor_id = seeded_users["doctor"].id
    target_date = (date.today() + timedelta(days=2)).isoformat()

    book_res = client.post(
        "/api/appointments",
        json={
            "doctor_id": doctor_id,
            "appointment_date": target_date,
            "appointment_time": "10:00",
            "reason": "Chest pain screening",
        },
        headers=patient_headers,
    )
    assert book_res.status_code == 201
    appt = book_res.json()
    assert appt["status"] == "pending"

    # Double-booking same doctor, date, and time should conflict (409)
    dup_res = client.post(
        "/api/appointments",
        json={
            "doctor_id": doctor_id,
            "appointment_date": target_date,
            "appointment_time": "10:00",
            "reason": "Duplicate slot",
        },
        headers=patient_headers,
    )
    assert dup_res.status_code == 409

    # Patient cannot confirm their own appointment
    forbidden_res = client.patch(
        f"/api/appointments/{appt['id']}/status",
        json={"status": "confirmed"},
        headers=patient_headers,
    )
    assert forbidden_res.status_code == 403

    # Doctor confirms appointment
    confirm_res = client.patch(
        f"/api/appointments/{appt['id']}/status",
        json={"status": "confirmed"},
        headers=doctor_headers,
    )
    assert confirm_res.status_code == 200
    assert confirm_res.json()["status"] == "confirmed"
