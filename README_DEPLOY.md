# LMS Deployment Guide

## Architecture
- **Frontend:** React (Vite) - Static files in `frontend/dist`.
- **Backend:** FastAPI (Python) - WSGI/ASGI via Gunicorn + Uvicorn.
- **Database:** SQLite - `sql_app.db` file.

## Prerequisites
- Python 3.10+
- Node.js (for building frontend)
- Linux/Unix server (recommended for Gunicorn)

## Steps to Deploy

### 1. Backend Setup
1. Clone the repository to the server.
2. Create a virtual environment: `python -m venv venv`.
3. Activate venv: `source venv/bin/activate`.
4. Install dependencies: `pip install -r pyproject.toml` (or use the requirements provided).
5. Run the server:
   ```bash
   gunicorn -c gunicorn_conf.py app.main:app
   ```

### 2. Frontend Setup
1. The optimized files are in `frontend/dist`.
2. Serve these files using a web server like **Nginx** or **Apache**.
3. Example Nginx config snippet:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       root /path/to/lms-sys/frontend/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       location /auth/ {
           proxy_pass http://localhost:8000;
       }
       location /courses/ {
           proxy_pass http://localhost:8000;
       }
       location /content/ {
           proxy_pass http://localhost:8000;
       }
       location /users/ {
           proxy_pass http://localhost:8000;
       }
   }
   ```

### 3. Database Migration
- Copy the `sql_app.db` file to the server's backend directory.
- Ensure the backend process has read/write permissions for this file and the folder it resides in.
