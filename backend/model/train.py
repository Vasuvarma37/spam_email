"""
Email Spam Detection Model Training Script
==========================================
Uses TF-IDF + Multinomial Naive Bayes on the SMS Spam Collection dataset.
Run this script once before starting the FastAPI server.
"""

import sys
import io
import os
import re
import requests
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, classification_report, confusion_matrix
)
import joblib

# Force UTF-8 output on Windows (avoids cp1252 UnicodeEncodeError)
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

# --- Paths --------------------------------------------------------------------
BASE_DIR     = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR  = os.path.join(BASE_DIR, '..', 'dataset')
DATASET_PATH = os.path.join(DATASET_DIR, 'spam.csv')
MODEL_PATH   = os.path.join(BASE_DIR, 'spam_model.pkl')
VECT_PATH    = os.path.join(BASE_DIR, 'vectorizer.pkl')
METRICS_PATH = os.path.join(BASE_DIR, 'metrics.pkl')

# Dataset source (SMS Spam Collection - public domain)
DATASET_URL = (
    "https://raw.githubusercontent.com/"
    "justmarkham/pycon-2016-tutorial/master/data/sms.tsv"
)

# --- Text Preprocessing -------------------------------------------------------
def preprocess_text(text: str) -> str:
    """Lowercase, strip non-alpha chars, collapse whitespace."""
    text = str(text).lower()
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

# --- Dataset Download ---------------------------------------------------------
def download_dataset() -> pd.DataFrame:
    os.makedirs(DATASET_DIR, exist_ok=True)

    if not os.path.exists(DATASET_PATH):
        print("Downloading dataset from:\n    " + DATASET_URL)
        resp = requests.get(DATASET_URL, timeout=30)
        resp.raise_for_status()
        df = pd.read_csv(
            io.StringIO(resp.text),
            sep='\t', header=None, names=['label', 'text']
        )
        df.to_csv(DATASET_PATH, index=False)
        print("Dataset saved -> " + DATASET_PATH)
    else:
        print("Dataset found  -> " + DATASET_PATH)
        df = pd.read_csv(DATASET_PATH)

    return df

# --- Training -----------------------------------------------------------------
def train() -> dict:
    print("\n" + "=" * 50)
    print("  SpamShield AI -- Model Training")
    print("=" * 50)

    # 1. Load data
    df = download_dataset()
    print("\nTotal samples : " + str(len(df)))
    print("  SPAM        : " + str((df['label'] == 'spam').sum()))
    print("  HAM         : " + str((df['label'] == 'ham').sum()))

    # 2. Preprocess
    df['text_clean']    = df['text'].apply(preprocess_text)
    df['label_binary']  = (df['label'] == 'spam').astype(int)

    # 3. Train / test split  (stratified)
    X_train, X_test, y_train, y_test = train_test_split(
        df['text_clean'], df['label_binary'],
        test_size=0.2, random_state=42, stratify=df['label_binary']
    )
    print("\nTrain: " + str(len(X_train)) + " | Test: " + str(len(X_test)))

    # 4. TF-IDF vectorization
    print("\nFitting TF-IDF vectorizer ...")
    vectorizer = TfidfVectorizer(
        max_features=5000,
        ngram_range=(1, 2),
        stop_words='english',
        sublinear_tf=True
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec  = vectorizer.transform(X_test)

    # 5. Train Multinomial Naive Bayes
    print("Training Multinomial Naive Bayes ...")
    model = MultinomialNB(alpha=0.1)
    model.fit(X_train_vec, y_train)

    # 6. Evaluate
    y_pred = model.predict(X_test_vec)
    metrics = {
        'accuracy' : float(accuracy_score(y_test, y_pred)),
        'precision': float(precision_score(y_test, y_pred, zero_division=0)),
        'recall'   : float(recall_score(y_test, y_pred, zero_division=0)),
        'f1'       : float(f1_score(y_test, y_pred, zero_division=0)),
        'train_samples': int(len(X_train)),
        'test_samples' : int(len(X_test)),
        'total_samples': int(len(df)),
        'spam_count'   : int((df['label'] == 'spam').sum()),
        'ham_count'    : int((df['label'] == 'ham').sum()),
    }

    print("\n" + "-" * 40)
    print("  Model Performance")
    print("-" * 40)
    print("  Accuracy  : {:.4f}  ({:.1f}%)".format(metrics['accuracy'], metrics['accuracy']*100))
    print("  Precision : {:.4f}".format(metrics['precision']))
    print("  Recall    : {:.4f}".format(metrics['recall']))
    print("  F1 Score  : {:.4f}".format(metrics['f1']))
    print("\n  Classification Report:")
    print(classification_report(y_test, y_pred, target_names=['HAM', 'SPAM']))

    cm = confusion_matrix(y_test, y_pred)
    print("  Confusion Matrix:\n" + str(cm) + "\n")

    # 7. Persist artifacts
    joblib.dump(model,      MODEL_PATH)
    joblib.dump(vectorizer, VECT_PATH)
    joblib.dump(metrics,    METRICS_PATH)
    print(f"💾  Saved → {MODEL_PATH}")
    print(f"💾  Saved → {VECT_PATH}")
    print(f"💾  Saved → {METRICS_PATH}")
    print("\n✨  Training complete!\n")

    return metrics


if __name__ == '__main__':
    train()
