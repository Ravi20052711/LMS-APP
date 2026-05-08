# LMS-SYS | Premium Learning Management System

A high-end, dynamic Learning Management System tailored for coaching institutes. Built with a modern tech stack focusing on performance, security, and a premium user experience.

## 🚀 Features

- **Premium UI/UX:** Glassmorphic design, modern Inter typography, and smooth Framer Motion animations.
- **Role-Based Access Control:** Distinct workflows for Admins, Teachers, and Students.
- **Immersive Classroom:** Interactive player with Markdown support and integrated Video streaming (YouTube/Vimeo).
- **Instructor Hub:** Complete curriculum management and real-time student progress analytics.
- **Admin Console:** Centralized user management, role elevation, and forced course enrollment.
- **Progress Tracking:** Granular lesson-level tracking with dynamic visual indicators.

## 🛠️ Tech Stack

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Database:** SQLite with SQLAlchemy ORM
- **Authentication:** OAuth2 with JWT (JSON Web Tokens)
- **Production:** Gunicorn with Uvicorn workers

### Frontend
- **Library:** React.js (Vite)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Charts:** Recharts
- **Icons:** Lucide React
- **Data Fetching:** Axios with automated interceptors

## 💻 Getting Started

### Prerequisites
- Python 3.10+
- Node.js & npm

### Backend Setup
1. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate
   ```
2. Install dependencies:
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic passlib[bcrypt] python-jose[cryptography] python-multipart pydantic-settings requests bcrypt==4.0.1
   ```
3. Run the server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 🔐 Admin Credentials
- **Name:** `Ravi`
- **Password:** `Ravi2711`

## 📖 Documentation
- **API Docs:** http://127.0.0.1:8000/docs
- **Deployment Guide:** See `README_DEPLOY.md`
- **Staff Training:** See `TRAINING_GUIDE.md`
