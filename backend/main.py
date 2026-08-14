"""
SpamShield AI - FastAPI Backend
================================
Endpoints:
  GET  /health   -> service health check
  GET  /stats    -> model performance metrics
  POST /predict  -> classify email text as SPAM or HAM
"""

import sys
import io
import os
import re

# Force UTF-8 output on Windows (avoids cp1252 UnicodeEncodeError)
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, validator

# ── App Setup ─────────────────────────────────────────────────────────────────
app = FastAPI(
    title="SpamShield AI",
    description="Real-time email spam detection powered by Naive Bayes + TF-IDF",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Allow any origin (local dev + Render + Vercel)
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model Paths ───────────────────────────────────────────────────────────────
MODEL_DIR    = os.path.join(os.path.dirname(__file__), "model")
MODEL_PATH   = os.path.join(MODEL_DIR, "spam_model.pkl")
VECT_PATH    = os.path.join(MODEL_DIR, "vectorizer.pkl")
METRICS_PATH = os.path.join(MODEL_DIR, "metrics.pkl")

# ── Load Artifacts ────────────────────────────────────────────────────────────
_model      = None
_vectorizer = None
_metrics    = {}

def load_artifacts() -> None:
    global _model, _vectorizer, _metrics
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            "❌  Model not found. Please run:  python model/train.py"
        )
    _model      = joblib.load(MODEL_PATH)
    _vectorizer = joblib.load(VECT_PATH)
    if os.path.exists(METRICS_PATH):
        _metrics = joblib.load(METRICS_PATH)
    print("[OK] Model artifacts loaded successfully.")

try:
    load_artifacts()
except FileNotFoundError as exc:
    print(exc)

# ── Text Preprocessing ────────────────────────────────────────────────────────
def preprocess(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)
    text = re.sub(r'\s+',         ' ', text).strip()
    return text

# ── Schemas ───────────────────────────────────────────────────────────────────
class TextInput(BaseModel):
    text: str

    @validator("text")
    def not_empty(cls, v):
        if not v.strip():
            raise ValueError("text must not be empty")
        return v

class PredictionResponse(BaseModel):
    label:            str    # "SPAM" | "HAM"
    confidence:       float  # probability of the predicted class
    spam_probability: float
    ham_probability:  float
    word_count:       int

class HealthResponse(BaseModel):
    status:       str
    model_loaded: bool

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health", response_model=HealthResponse, tags=["System"])
def health_check():
    """Return service health status."""
    return HealthResponse(status="healthy", model_loaded=_model is not None)


@app.get("/stats", tags=["Model"])
def get_stats():
    """Return model performance metrics computed during training."""
    if not _metrics:
        raise HTTPException(status_code=503, detail="Metrics not available. Run training first.")
    return _metrics


@app.post("/predict", response_model=PredictionResponse, tags=["Prediction"])
def predict(payload: TextInput):
    """
    Classify a piece of text as SPAM or HAM.

    - **text**: Raw email / SMS content (plain text)
    """
    if _model is None or _vectorizer is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Run  python model/train.py  first."
        )

    cleaned = preprocess(payload.text)
    vec     = _vectorizer.transform([cleaned])
    proba   = _model.predict_proba(vec)[0]   # [P(ham), P(spam)]

    ham_prob  = float(proba[0])
    spam_prob = float(proba[1])
    label     = "SPAM" if spam_prob >= 0.5 else "HAM"
    confidence = spam_prob if label == "SPAM" else ham_prob

    return PredictionResponse(
        label=label,
        confidence=round(confidence, 4),
        spam_probability=round(spam_prob, 4),
        ham_probability=round(ham_prob, 4),
        word_count=len(payload.text.split()),
    )
