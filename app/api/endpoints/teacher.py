from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from app.api import deps
from app.models import models
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class StudentProgress(BaseModel):
    student_name: str
    course_title: str
    course_id: int
    user_id: int
    enrolled_at: datetime
    completed_lessons: int
    total_lessons: int
    progress_percentage: float
    last_active: Optional[datetime]

@router.get("/student-progress", response_model=List[StudentProgress])
def get_student_progress(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.check_admin_or_teacher),
) -> Any:
    """
    Retrieve progress analytics for students enrolled in teacher's courses.
    """
    # 1. Get all courses for this teacher
    teacher_courses = db.query(models.Course).filter(models.Course.instructor_id == current_user.id).all()
    course_ids = [c.id for c in teacher_courses]

    if not course_ids and current_user.role != models.UserRole.ADMIN:
        return []
    
    # If admin, show all courses progress? Or just keep it to teacher's courses?
    # Request says "teachers can see which student is enrolled to which course", 
    # but doesn't specify all courses or just their own. 
    # Usually teachers only see their own students.
    
    query = db.query(
        models.User.name.label("student_name"),
        models.Course.title.label("course_title"),
        models.Course.id.label("course_id"),
        models.User.id.label("user_id"),
        models.Enrollment.enrolled_at,
    ).join(models.Enrollment, models.User.id == models.Enrollment.user_id)\
     .join(models.Course, models.Enrollment.course_id == models.Course.id)

    if current_user.role != models.UserRole.ADMIN:
        query = query.filter(models.Course.id.in_(course_ids))

    enrollments = query.all()
    results = []

    for e in enrollments:
        # Total lessons in course
        total_lessons = db.query(func.count(models.Lesson.id))\
            .join(models.Module)\
            .filter(models.Module.course_id == e.course_id).scalar() or 0
        
        # Completed lessons for this student in this course
        completed_lessons = db.query(func.count(models.UserLessonProgress.id))\
            .join(models.Lesson)\
            .join(models.Module)\
            .filter(
                models.UserLessonProgress.user_id == e.user_id,
                models.Module.course_id == e.course_id
            ).scalar() or 0
        
        # Last active (max completed_at)
        last_active = db.query(func.max(models.UserLessonProgress.completed_at))\
            .join(models.Lesson)\
            .join(models.Module)\
            .filter(
                models.UserLessonProgress.user_id == e.user_id,
                models.Module.course_id == e.course_id
            ).scalar()
        
        progress_percentage = (completed_lessons / total_lessons * 100) if total_lessons > 0 else 0
        
        results.append(StudentProgress(
            student_name=e.student_name,
            course_title=e.course_title,
            course_id=e.course_id,
            user_id=e.user_id,
            enrolled_at=e.enrolled_at,
            completed_lessons=completed_lessons,
            total_lessons=total_lessons,
            progress_percentage=round(progress_percentage, 2),
            last_active=last_active
        ))

    return results
