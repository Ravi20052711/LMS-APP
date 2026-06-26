FROM python:3.10-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install python packages directly via pip for speed and simplicity
RUN pip install --no-cache-dir \
    fastapi \
    uvicorn \
    sqlalchemy \
    pydantic[email] \
    email-validator \
    passlib[bcrypt] \
    python-jose[cryptography] \
    python-multipart \
    pydantic-settings \
    requests \
    bcrypt==4.0.1 \
    httpx \
    pymysql

# Copy app code
COPY app /app/app

# Expose port
EXPOSE 8000

# Run API server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
