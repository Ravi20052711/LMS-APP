# LMS-SYS | Premium AI-Powered Offline LMS

An upgraded, AI-powered offline Learning Management System (LMS) designed for students to study lessons, track progress, and ask doubts to a local offline AI Tutor powered by **Qwen 3.5:4B** (via Ollama). This setup is fully private, secure, and requires zero paid APIs or internet connectivity.

---

## 🎯 Project Objective
The objective of this project is to build an AI-powered offline LMS that helps students learn more effectively. It provides curriculum structure, course enrollment, lesson-by-lesson progress tracking, and an integrated offline AI Study Buddy. The AI Study Buddy solves doubts instantly using the locally running Qwen model without depending on any external cloud services or paying API fees.

## ⚠️ Problem Statement
Modern online learning platforms rely heavily on cloud-based AI tools (e.g. OpenAI, Claude) which suffer from:
1. **Subscription costs:** Costly tokens for API requests.
2. **Privacy concerns:** Student data and learning logs are uploaded to external servers.
3. **Internet reliance:** High-speed internet is required, making study sessions impossible in offline environments.

## 💡 Solution Explanation
By converting the LMS into an **offline-first platform**, we integrate a locally deployed LLM (Qwen 3.5:4B) directly into the student classroom workspace. 
- **Ollama Host:** Ollama manages the model weights locally on port `11434`.
- **FastAPI Backend Service:** Queries the local Ollama instance via HTTP requests (using zero-dependency `urllib`).
- **Contextual Prompting:** When a student opens a chat thread in a lesson, the backend injects the lesson context (text contents) into the prompt so Qwen provides precise, context-aware tutor assistance.
- **Frontend Local History Caching:** Conversation histories are cached locally in `localStorage` per student and per lesson, preserving offline privacy and session state.

---

## 🛠️ Technologies Used

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Database:** SQLite with SQLAlchemy ORM
- **AI Router & Client:** Standard Python HTTP libraries (`urllib`, `json`)
- **Authentication:** JWT (JSON Web Tokens) with Passlib bcrypt hashing

### Frontend
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS v4 (with custom `@theme` configuration)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Markdown Parsing:** React Markdown
- **Visual Progress Charts:** Recharts

---

## ⚙️ System Architecture & Workflow

### App Workflow
1. **Authentication:** The student registers/logs in and is redirected to their personalized dashboard.
2. **Dashboard Overview:** Displays active course completion stats, progress metrics, and a shortcut to the AI Tutor.
3. **Course Enrollment:** Students explore the Course Catalog and enroll in courses.
4. **Classroom View:** Students read lessons. Completing a lesson unlocks a checkmark milestone and updates their course progress bar.
5. **Doubt Solving:** If a student encounters a difficult topic, they click "AI Study Buddy".

```mermaid
graph TD
    A[Student Classroom UI] -->|Sends doubt + Lesson Context| B[FastAPI Endpoint /ai/chat]
    B -->|Prepares System Prompt + History| C[Local Ollama API /api/chat]
    C -->|Executes Offline Inference| D[Qwen 3.5:4B Model]
    D -->|Generates Response text| C
    C -->|Returns JSON| B
    B -->|Returns Markdown Response| A
```

### AI Integration Workflow
1. Student types a question in the sidebar.
2. React client reads active lesson state (`title`, `body`) and packages it with the user message and session chat history.
3. Axios client sends a POST request to `/ai/chat` (backed up by `/api/ai/chat`).
4. Backend parses database records for the lesson body and constructs a prompt containing context tags.
5. Backend makes a synchronous POST call to `http://localhost:11434/api/chat`.
6. Ollama processes query locally on the computer's CPU/GPU and returns the response block.
7. Frontend receives the response, appends it to history, saves it in `localStorage`, and displays it with Markdown formatting.

---

## 📂 Folder Structure
```
LMS-APP/
├── app/
│   ├── api/
│   │   ├── endpoints/
│   │   │   ├── admin.py       # Admin user/course enrollment rules
│   │   │   ├── ai.py          # NEW: Doubt-solving LLM router
│   │   │   ├── auth.py        # Authentication & Registration
│   │   │   ├── content.py     # Module, lesson, progress tracking
│   │   │   ├── courses.py     # Modified: Added student's enrolled courses endpoint
│   │   │   └── teacher.py     # Teacher course progress analytics
│   │   └── deps.py            # FastAPI dependency injections
│   ├── core/
│   │   ├── config.py          # Config loader (Ollama host & model configs)
│   │   └── security.py        # Password hashing & JWT helper utilities
│   ├── db/
│   │   └── database.py        # SQLite SQLAlchemy engine config
│   ├── models/
│   │   └── models.py          # Database models (User, Course, Module, Lesson, etc.)
│   ├── services/
│   │   └── ai_service.py      # NEW: Offline local model client service
│   └── main.py                # Main FastAPI execution file
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js       # Interceptor setup
│   │   ├── components/
│   │   │   └── Skeleton.jsx   # Loading state placeholders
│   │   ├── context/
│   │   │   └── AuthContext.jsx# React Context for auth user tracking
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Classroom.jsx  # Modified: Slide-out AI Tutor panel & local storage sync
│   │   │   ├── CourseBuilder.jsx
│   │   │   ├── CourseCatalog.jsx
│   │   │   ├── CourseDetail.jsx
│   │   │   ├── Login.jsx      # Modified: Updated premium dark-glass UI
│   │   │   ├── Signup.jsx     # Modified: Matching premium visual styles
│   │   │   ├── StudentDashboard.jsx # NEW: Personalized learning dashboard
│   │   │   └── TeacherDashboard.jsx
│   │   ├── App.css
│   │   ├── App.jsx            # Modified: Configured dynamic Home router
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .env                       # NEW: Env file holding local port configurations
└── pyproject.toml             # Python dependencies configuration
```

---

## ⚙️ Setup Instructions

### 1. Run & Connect Qwen 3.5:4B Offline
Ensure you have Ollama installed on your system. 
1. Open your terminal/command prompt.
2. Run the following command to download and start the model:
   ```bash
   ollama run qwen3.5:4b
   ```
3. Test that Ollama is listening by querying:
   ```bash
   ollama list
   ```
   *Note: If CPU performance is limited or you experience response timeouts, you can switch to a smaller, faster model like `qwen:4b` or `qwen2.5:3b`. Simply edit the `OLLAMA_MODEL` environment variable in the `.env` file.*

### 2. Run Backend API
1. Navigate to the project root directory.
2. Create and activate a virtual environment:
   ```bash
   py -m venv venv
   # Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # Command Prompt:
   .\venv\Scripts\activate.bat
   ```
3. Install the dependencies:
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic passlib[bcrypt] python-jose[cryptography] python-multipart pydantic-settings requests bcrypt==4.0.1 httpx
   ```
4. Verify your `.env` configuration file has the correct model settings:
   ```env
   OLLAMA_API_BASE=http://localhost:11434
   OLLAMA_MODEL=qwen3.5:4b
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```
   *The Swagger interactive documentation will be available at: http://127.0.0.1:8000/docs*

### 3. Run Frontend
1. Open a new terminal and navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser at: `http://localhost:5173`.

---

## 📌 Features
- **Offline AI Study Buddy:** Directly queries local model inside the classroom side-panel.
- **Dynamic Context-Aware Doubt Solving:** Automatically appends active lesson details to AI requests to answer questions relative to reading materials.
- **Responsive Dashboard:** View stats cards, overall completion metrics, and continuing shortcuts.
- **Progress Tracking:** Lesson completions instantly update progress percentages.
- **Session Caching:** Chats are persisted in `localStorage` per student and per lesson.
- **Premium Aesthetics:** Dark slate navigation, modern typography, glassmorphism containers, and smooth motion transitions.

---

## 🛰️ Key API Endpoints
- `POST /ai/chat` (also maps to `/api/ai/chat`): Query the offline AI Tutor.
- `GET /courses/enrolled`: Retrieve student's enrolled courses.
- `POST /content/lessons/{lesson_id}/complete`: Complete lesson toggle.
- `GET /content/courses/{course_id}/progress`: Fetch completed lessons IDs list.

---

## 🚀 Future Enhancements
1. **RAG (Retrieval-Augmented Generation):** Parse PDF course manuals locally using LangChain and ChromaDB to feed specific textbook excerpts to the model.
2. **Voice doubts:** Integrate local Whisper model to transcribe voice questions offline.
3. **Local PDF certificate generation:** Let students download course completion certificates directly.

---

## 🎤 Interview Explanation
"In this upgrade project, I converted a standard LMS into a privacy-first, offline-capable AI learning platform. The core challenge was integrating an LLM without relying on external APIs. I solved this by leveraging a locally deployed Qwen model managed by Ollama. 

On the backend, I built a zero-dependency service that queries Ollama's endpoints and handles timeout errors gracefully if the model isn't active, showing a helpful troubleshooter guide. To make the assistant intelligent, I integrated context injection: the server detects the active lesson, extracts the text contents, and automatically passes it along with session history to the Qwen model. 

On the frontend, I redesigned the student interface to include a personalized Dashboard showing enrolled courses, progress bars, and stats. I also added a slide-over AI tutor chatbot directly in the classroom that caches session history in `localStorage` so students can retain their session context offline without unnecessary database traffic. This makes the system responsive, highly secure, and cheap to run."
