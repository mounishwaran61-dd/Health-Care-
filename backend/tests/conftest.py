import os

os.environ["ENVIRONMENT"] = "test"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import hash_password
from app.database.session import Base, get_db
from app.main import app
from app.models.user import DoctorProfile, PatientProfile, User


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def seeded_users(db_session):
    admin = User(
        full_name="Test Admin",
        email="admin@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="admin",
    )
    doctor = User(
        full_name="Dr. Test Doctor",
        email="doctor@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="doctor",
    )
    patient = User(
        full_name="Test Patient",
        email="patient@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="patient",
    )
    db_session.add_all([admin, doctor, patient])
    db_session.flush()

    db_session.add(
        DoctorProfile(
            user_id=doctor.id,
            specialization="Cardiology",
            license_number="TEST-LIC-001",
            consultation_fee=100.0,
        )
    )
    db_session.add(PatientProfile(user_id=patient.id, blood_group="O+"))
    db_session.commit()
    return {"admin": admin, "doctor": doctor, "patient": patient}


def auth_headers(client: TestClient, email: str, password: str = "TestPass123!") -> dict[str, str]:
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
