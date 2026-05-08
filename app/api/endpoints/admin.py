from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.api import deps
from app.models import models
from app.schemas import user as user_schemas
from app.schemas import course as course_schemas
from pydantic import BaseModel

router = APIRouter()

class UserRoleUpdate(BaseModel):
    role: models.UserRole

@router.get("/users", response_model=List[user_schemas.User])
def read_users(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(deps.check_admin),
) -> Any:
    """
    Retrieve all users.
    """
    users = db.query(models.User).offset(skip).limit(limit).all()
    return users

@router.put("/users/{user_id}/status")
def update_user_status(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    current_user: models.User = Depends(deps.check_admin),
) -> Any:
    """
    Toggle user active status.
    """
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.add(user)
    db.commit()
    return {"message": f"User {'enabled' if user.is_active else 'disabled'}", "is_active": user.is_active}

@router.put("/users/{user_id}/role", response_model=user_schemas.User)
def update_user_role(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    role_in: UserRoleUpdate,
    current_user: models.User = Depends(deps.check_admin),
) -> Any:
    """
    Update user role.
    """
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = role_in.role
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

class EnrollmentForce(BaseModel):
    user_id: int
    course_id: int

@router.post("/enroll")
def force_enroll(
    *,
    db: Session = Depends(deps.get_db),
    enroll_in: EnrollmentForce,
    current_user: models.User = Depends(deps.check_admin),
) -> Any:
    """
    Force enroll a student into a course.
    """
    course = db.query(models.Course).filter(models.Course.id == enroll_in.course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    user = db.query(models.User).filter(models.User.id == enroll_in.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == enroll_in.user_id,
        models.Enrollment.course_id == enroll_in.course_id
    ).first()
    
    if existing:
        return {"message": "User already enrolled"}

    enrollment = models.Enrollment(user_id=enroll_in.user_id, course_id=enroll_in.course_id)
    db.add(enrollment)
    db.commit()
    return {"message": "Successfully enrolled"}

@router.delete("/unenroll")
def force_unenroll(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    course_id: int,
    current_user: models.User = Depends(deps.check_admin),
) -> Any:
    """
    Force unenroll a student from a course.
    """
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == user_id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")

    db.delete(enrollment)
    db.commit()
    return {"message": "Successfully unenrolled"}
