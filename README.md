# 🛡️ SpamShield AI — Email Spam Detector

A full-stack machine learning project that detects spam emails and SMS messages in real time.

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (glassmorphism dark theme) |
| Backend | Python 3.10+ + FastAPI + Uvicorn |
| ML Model | scikit-learn (TF-IDF + Multinomial Naive Bayes) |
| Dataset | SMS Spam Collection (~5,500 labeled messages) |

---

## 📁 Project Structure

```
spam-detector/
├── backend/
│   ├── main.py              ← FastAPI server
│   ├── requirements.txt
│   ├── venv/                ← Python virtual environment (auto-created)
│   ├── model/
│   │   ├── train.py         ← Training script
│   │   ├── spam_model.pkl   ← Trained model (generated)
│   │   ├── vectorizer.pkl   ← TF-IDF vectorizer (generated)
│   │   └── metrics.pkl      ← Performance metrics (generated)
│   └── dataset/
│       └── spam.csv         ← SMS Spam Collection (auto-downloaded)
└── frontend/
    ├── index.html
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css
    │   └── components/
    │       ├── Header.jsx
    │       ├── EmailInput.jsx
    │       ├── ResultCard.jsx
    │       └── StatsPanel.jsx
    └── package.json
```

---

## 🚀 Getting Started

### Step 1 — Train the ML Model (once)

```powershell
cd backend
.\venv\Scripts\activate
python model/train.py
```

This will:
- Download the SMS Spam Collection dataset
- Train TF-IDF + Naive Bayes classifier
- Save `spam_model.pkl`, `vectorizer.pkl`, and `metrics.pkl`
- Print accuracy metrics (~97%)

### Step 2 — Start the FastAPI Backend

```powershell
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload
```

Backend runs at: **http://localhost:8000**
Swagger docs at: **http://localhost:8000/docs**

### Step 3 — Start the React Frontend

```powershell
cd frontend
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check |
| GET | `/stats` | Model performance metrics |
| POST | `/predict` | Classify text as SPAM or HAM |

### POST /predict

**Request:**
```json
{ "text": "Congratulations! You've won a free iPhone!" }
```

**Response:**
```json
{
  "label": "SPAM",
  "confidence": 0.9987,
  "spam_probability": 0.9987,
  "ham_probability": 0.0013,
  "word_count": 8
}
```

---

## 🎯 Model Performance

| Metric | Score |
|--------|-------|
| Accuracy | ~97% |
| Precision | ~99% |
| Recall | ~93% |
| F1 Score | ~96% |

Model: **Multinomial Naive Bayes** with TF-IDF (5000 features, bigrams, sublinear TF)
Dataset: **SMS Spam Collection** — 5,574 messages (747 SPAM, 4827 HAM)
