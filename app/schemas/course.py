from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel
from app.models.models import ContentType
from app.schemas.user import UserInfo

# Enrollment Schemas
class Enrollment(BaseModel):
    id: int
    user_id: int
    course_id: int
    enrolled_at: datetime

    class Config:
        from_attributes = True

# Lesson Schemas
class LessonBase(BaseModel):
    title: str
    content_type: ContentType = ContentType.TEXT
    body: str
    order_index: int

class LessonCreate(LessonBase):
    pass

class LessonUpdate(BaseModel):
    title: Optional[str] = None
    content_type: Optional[ContentType] = None
    body: Optional[str] = None
    order_index: Optional[int] = None

class Lesson(LessonBase):
    id: int
    module_id: int

    class Config:
        from_attributes = True

# Module Schemas
class ModuleBase(BaseModel):
    title: str
    order_index: int

class ModuleCreate(ModuleBase):
    pass

class ModuleUpdate(BaseModel):
    title: Optional[str] = None
    order_index: Optional[int] = None

class Module(ModuleBase):
    id: int
    course_id: int
    lessons: List[Lesson] = []

    class Config:
        from_attributes = True

# Course Schemas
class CourseBase(BaseModel):
    title: str
    description: Optional[str] = None

class CourseCreate(CourseBase):
    pass

class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None

class Course(CourseBase):
    id: int
    instructor_id: int
    instructor: Optional[UserInfo] = None
    created_at: datetime
    modules: List[Module] = []
    enrollments: List[Enrollment] = []

    class Config:
        from_attributes = True
