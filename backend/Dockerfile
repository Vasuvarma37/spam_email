# ──────────────────────────────────────────────
# SpamShield AI — Backend Dockerfile
# Bakes the trained model into the image at
# build time so there is zero inference delay.
# ──────────────────────────────────────────────

FROM python:3.11-slim

# System deps (minimal)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python dependencies first (layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY . .

# Train the ML model and save artifacts (runs once at build time)
RUN python model/train.py

# Render injects $PORT at runtime; default to 8000 for local use
EXPOSE 8000
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
