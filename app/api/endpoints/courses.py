from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.api import deps
from app.models import models
from app.schemas import course as course_schemas

router = APIRouter()

@router.get("/my-courses", response_model=List[course_schemas.Course])
def read_my_courses(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve courses created by the current user.
    """
    courses = db.query(models.Course)\
        .options(joinedload(models.Course.instructor))\
        .filter(models.Course.instructor_id == current_user.id).all()
    return courses

@router.get("/", response_model=List[course_schemas.Course])
def read_courses(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve all courses in the system.
    """
    courses = db.query(models.Course)\
        .options(joinedload(models.Course.instructor))\
        .offset(skip).limit(limit).all()
    return courses

@router.post("/", response_model=course_schemas.Course)
def create_course(
    *,
    db: Session = Depends(deps.get_db),
    course_in: course_schemas.CourseCreate,
    current_user: models.User = Depends(deps.check_admin_or_teacher),
) -> Any:
    """
    Create a new course.
    
    Only users with 'admin' or 'teacher' roles can create courses.
    """
    # Strict enforcement as per user request: "only teacher can add course"
    if current_user.role != models.UserRole.TEACHER and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Only teachers can add courses")

    course = models.Course(
        title=course_in.title,
        description=course_in.description,
        instructor_id=current_user.id,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return course

@router.get("/enrolled", response_model=List[course_schemas.Course])
def read_enrolled_courses(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve courses the current user is enrolled in.
    """
    enrollments = db.query(models.Enrollment).filter(models.Enrollment.user_id == current_user.id).all()
    course_ids = [e.course_id for e in enrollments]
    if not course_ids:
        return []
    courses = db.query(models.Course)\
        .options(joinedload(models.Course.instructor))\
        .filter(models.Course.id.in_(course_ids)).all()
    return courses

@router.get("/{id}", response_model=course_schemas.Course)
def read_course(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
) -> Any:
    """
    Get course by ID.
    """
    course = db.query(models.Course)\
        .options(joinedload(models.Course.instructor), joinedload(models.Course.enrollments))\
        .filter(models.Course.id == id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@router.put("/{id}", response_model=course_schemas.Course)
def update_course(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    course_in: course_schemas.CourseUpdate,
    current_user: models.User = Depends(deps.check_admin_or_teacher),
) -> Any:
    """
    Update a course.
    """
    course = db.query(models.Course).filter(models.Course.id == id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check ownership
    if course.instructor_id != current_user.id and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    update_data = course_in.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(course, field, update_data[field])
    
    db.add(course)
    db.commit()
    db.refresh(course)
    return course

@router.delete("/{id}", response_model=course_schemas.Course)
def delete_course(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    current_user: models.User = Depends(deps.check_admin_or_teacher),
) -> Any:
    """
    Delete a course.
    """
    course = db.query(models.Course).filter(models.Course.id == id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check ownership
    if course.instructor_id != current_user.id and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    db.delete(course)
    db.commit()
    return course
