from datetime import date
from tests.conftest import auth_headers


def test_doctor_creates_medical_record_and_patient_views_it(client, seeded_users):
    doctor_headers = auth_headers(client, "doctor@example.com")
    patient_headers = auth_headers(client, "patient@example.com")
    patient_id = seeded_users["patient"].id

    # Patient cannot create medical records
    patient_attempt = client.post(
        "/api/records",
        json={
            "patient_id": patient_id,
            "diagnosis": "Self diagnosis",
            "prescription": "Rest",
            "record_date": date.today().isoformat(),
        },
        headers=patient_headers,
    )
    assert patient_attempt.status_code == 403

    # Doctor creates record
    create_res = client.post(
        "/api/records",
        json={
            "patient_id": patient_id,
            "diagnosis": "Mild Anemia",
            "prescription": "Ferrous sulfate 325mg daily",
            "vitals": "BP 118/76",
            "record_date": date.today().isoformat(),
        },
        headers=doctor_headers,
    )
    assert create_res.status_code == 201
    assert create_res.json()["diagnosis"] == "Mild Anemia"

    # Patient sees their record
    list_res = client.get("/api/records", headers=patient_headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1
    assert list_res.json()[0]["patient_name"] == "Test Patient"


def test_dashboard_analytics_access(client, seeded_users):
    admin_headers = auth_headers(client, "admin@example.com")
    res = client.get("/api/analytics/dashboard", headers=admin_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["total_doctors"] == 1
    assert data["total_patients"] == 1
