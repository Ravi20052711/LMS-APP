from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api import deps
from app.models import models
from app.schemas import course as course_schemas

router = APIRouter()

# --- Module Endpoints ---

@router.post("/{course_id}/modules", response_model=course_schemas.Module)
def create_module(
    *,
    db: Session = Depends(deps.get_db),
    course_id: int,
    module_in: course_schemas.ModuleCreate,
    current_user: models.User = Depends(deps.check_admin_or_teacher),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    if course.instructor_id != current_user.id and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    module = models.Module(
        **module_in.model_dump(),
        course_id=course_id
    )
    db.add(module)
    db.commit()
    db.refresh(module)
    return module

# --- Lesson Endpoints ---

@router.post("/modules/{module_id}/lessons", response_model=course_schemas.Lesson)
def create_lesson(
    *,
    db: Session = Depends(deps.get_db),
    module_id: int,
    lesson_in: course_schemas.LessonCreate,
    current_user: models.User = Depends(deps.check_admin_or_teacher),
) -> Any:
    module = db.query(models.Module).filter(models.Module.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    course = db.query(models.Course).filter(models.Course.id == module.course_id).first()
    if course.instructor_id != current_user.id and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    lesson = models.Lesson(
        **lesson_in.model_dump(),
        module_id=module_id
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return lesson

@router.get("/lessons/{lesson_id}", response_model=course_schemas.Lesson)
def read_lesson(
    *,
    db: Session = Depends(deps.get_db),
    lesson_id: int,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    
    module = db.query(models.Module).filter(models.Module.id == lesson.module_id).first()
    course = db.query(models.Course).filter(models.Course.id == module.course_id).first()

    # Access Gate: Enrolled students, Instructor, or Admin
    is_enrolled = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course.id
    ).first()

    if not is_enrolled and course.instructor_id != current_user.id and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="You must be enrolled to view this lesson")

    return lesson

# --- Enrollment Endpoints ---

@router.post("/{course_id}/enroll", status_code=status.HTTP_201_CREATED)
def enroll_in_course(
    *,
    db: Session = Depends(deps.get_db),
    course_id: int,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    existing_enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if existing_enrollment:
        raise HTTPException(status_code=400, detail="Already enrolled in this course")

    enrollment = models.Enrollment(user_id=current_user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    return {"message": "Successfully enrolled"}

# --- Progress Endpoints ---

@router.post("/lessons/{lesson_id}/complete")
def complete_lesson(
    *,
    db: Session = Depends(deps.get_db),
    lesson_id: int,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    
    # Check if already completed
    existing = db.query(models.UserLessonProgress).filter(
        models.UserLessonProgress.user_id == current_user.id,
        models.UserLessonProgress.lesson_id == lesson_id
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"completed": False}

    progress = models.UserLessonProgress(user_id=current_user.id, lesson_id=lesson_id)
    db.add(progress)
    db.commit()
    return {"completed": True}

@router.get("/courses/{course_id}/progress")
def get_course_progress(
    *,
    db: Session = Depends(deps.get_db),
    course_id: int,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    # Get all lessons for the course
    lessons = db.query(models.Lesson).join(models.Module).filter(models.Module.course_id == course_id).all()
    lesson_ids = [l.id for l in lessons]
    
    # Get completed lessons for the user
    completed = db.query(models.UserLessonProgress).filter(
        models.UserLessonProgress.user_id == current_user.id,
        models.UserLessonProgress.lesson_id.in_(lesson_ids)
    ).all()
    
    completed_ids = [c.lesson_id for c in completed]
    
    return {
        "completed_ids": completed_ids,
        "total_lessons": len(lesson_ids)
    }
