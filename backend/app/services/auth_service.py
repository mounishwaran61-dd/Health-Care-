from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import DoctorProfile, PatientProfile, User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.schemas.user import UserOut


def register_user(db: Session, payload: RegisterRequest) -> TokenResponse:
    """Register a new patient or doctor user and create their role profile."""
    normalized_email = payload.email.lower().strip()
    if db.query(User).filter(User.email == normalized_email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    if payload.role == "doctor":
        if not payload.license_number or not payload.license_number.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Medical license number is required for doctor registration.",
            )
        existing_license = (
            db.query(DoctorProfile)
            .filter(DoctorProfile.license_number == payload.license_number.strip())
            .first()
        )
        if existing_license:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This medical license number is already registered.",
            )

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        role=payload.role,
        phone=payload.phone,
        is_active=True,
    )
    db.add(user)
    db.flush()

    if payload.role == "doctor":
        db.add(
            DoctorProfile(
                user_id=user.id,
                specialization=(payload.specialization or "General Medicine").strip(),
                license_number=payload.license_number.strip(),
            )
        )
    else:
        db.add(PatientProfile(user_id=user.id))

    db.commit()
    db.refresh(user)

    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


def authenticate_user(db: Session, payload: LoginRequest) -> TokenResponse:
    """Verify email/password and issue a JWT token."""
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Contact an administrator.",
        )

    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))
