from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.deps import get_current_user, require_roles
from app.database.session import get_db
from app.models.user import DoctorProfile, PatientProfile, User
from app.schemas.user import ProfileUpdate, UserOut

router = APIRouter(prefix="/users", tags=["Users & Profiles"])


@router.get("/doctors", response_model=list[UserOut])
def list_doctors(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = (
        db.query(User)
        .options(joinedload(User.doctor_profile))
        .outerjoin(DoctorProfile)
        .filter(User.role == "doctor", User.is_active.is_(True))
    )
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                User.full_name.ilike(term),
                DoctorProfile.specialization.ilike(term),
            )
        )
    return query.order_by(User.full_name.asc()).all()


@router.get("/patients", response_model=list[UserOut])
def list_patients(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin", "doctor")),
):
    query = (
        db.query(User)
        .options(joinedload(User.patient_profile))
        .filter(User.role == "patient")
    )
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(or_(User.full_name.ilike(term), User.email.ilike(term)))
    return query.order_by(User.full_name.asc()).all()


@router.get("", response_model=list[UserOut])
def list_all_users(
    role: str | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    query = db.query(User).options(
        joinedload(User.doctor_profile), joinedload(User.patient_profile)
    )
    if role:
        query = query.filter(User.role == role)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(or_(User.full_name.ilike(term), User.email.ilike(term)))
    return query.order_by(User.created_at.desc()).all()


@router.put("/profile", response_model=UserOut)
def update_my_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    current_user.full_name = payload.full_name.strip()
    current_user.phone = payload.phone

    if current_user.role == "patient":
        profile = current_user.patient_profile or PatientProfile(user_id=current_user.id)
        if not current_user.patient_profile:
            db.add(profile)
        profile.date_of_birth = payload.date_of_birth
        profile.gender = payload.gender
        profile.blood_group = payload.blood_group
        profile.address = payload.address
        profile.emergency_contact = payload.emergency_contact
        profile.allergies = payload.allergies

    elif current_user.role == "doctor":
        profile = current_user.doctor_profile
        if profile:
            if payload.specialization:
                profile.specialization = payload.specialization.strip()
            if payload.experience_years is not None:
                profile.experience_years = payload.experience_years
            if payload.consultation_fee is not None:
                profile.consultation_fee = payload.consultation_fee
            if payload.available_days:
                profile.available_days = payload.available_days.strip()
            profile.bio = payload.bio

    db.commit()
    db.refresh(current_user)
    return current_user


@router.patch("/{user_id}/toggle-active", response_model=UserOut)
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own admin account.")
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found.")
    target.is_active = not target.is_active
    db.commit()
    db.refresh(target)
    return target
