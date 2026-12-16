def test_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_register_patient_and_login(client):
    reg_res = client.post(
        "/api/auth/register",
        json={
            "full_name": "Samira Patel",
            "email": "samira@example.com",
            "password": "Password123",
            "role": "patient",
            "phone": "555-0199",
        },
    )
    assert reg_res.status_code == 201
    data = reg_res.json()
    assert data["user"]["email"] == "samira@example.com"
    assert data["user"]["role"] == "patient"
    assert "access_token" in data

    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {data['access_token']}"})
    assert me_res.status_code == 200
    assert me_res.json()["full_name"] == "Samira Patel"


def test_register_doctor_requires_license(client):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": "Dr. Missing License",
            "email": "nolicense@example.com",
            "password": "Password123",
            "role": "doctor",
            "specialization": "Neurology",
        },
    )
    assert res.status_code == 400


def test_invalid_login_rejected(client, seeded_users):
    res = client.post(
        "/api/auth/login",
        json={"email": "patient@example.com", "password": "WrongPassword"},
    )
    assert res.status_code == 401
