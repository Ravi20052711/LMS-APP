from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.db.database import engine, Base
from app.models import models
from app.api import deps
from app.models.models import User
from app.schemas.user import User as UserSchema
from app.api.endpoints import auth, courses, content, admin, teacher, ai
from app.core import security
from app.db.database import SessionLocal

# Create the database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LMS API",
    description="A robust Learning Management System API for coaching institutes.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

@app.on_event("startup")
def create_initial_admin():
    db = SessionLocal()
    try:
        # Check if admin already exists
        admin_user = db.query(models.User).filter(models.User.name == "Ravi").first()
        if not admin_user:
            # Create the hardcoded admin as requested
            admin_user = models.User(
                name="Ravi",
                email="admin@lms.com", 
                hashed_password=security.get_password_hash("Ravi2711"),
                role=models.UserRole.ADMIN,
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("Hardcoded admin 'Ravi' created.")
    finally:
        db.close()

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(courses.router, prefix="/courses", tags=["courses"])
app.include_router(content.router, prefix="/content", tags=["content"])
app.include_router(admin.router, prefix="/admin", tags=["admin"])
app.include_router(teacher.router, prefix="/teacher", tags=["teacher"])
app.include_router(ai.router, prefix="/ai", tags=["ai"])
app.include_router(ai.router, prefix="/api/ai", tags=["ai"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the LMS API"}

@app.get("/users/me", response_model=UserSchema)
def read_users_me(current_user: User = Depends(deps.get_current_user)):
    return current_user
