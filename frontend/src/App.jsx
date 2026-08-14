import { useState } from 'react';
import Header     from './components/Header';
import EmailInput from './components/EmailInput';
import ResultCard from './components/ResultCard';
import StatsPanel from './components/StatsPanel';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function App() {
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (text) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API}/predict`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ text }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Prediction failed');
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <Header />

      {/* ── Input ── */}
      <EmailInput onAnalyze={handleAnalyze} isLoading={loading} />

      {/* ── Error Banner ── */}
      {error && (
        <div
          className="glass fade-up"
          style={{
            padding: '16px 22px',
            marginBottom: 24,
            borderColor: 'rgba(255,65,108,0.35)',
            background: 'rgba(255,65,108,0.08)',
            color: '#ff6b8a',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* ── Result ── */}
      {result && <ResultCard result={result} />}

      {/* ── Stats ── */}
      <StatsPanel />

      {/* ── Footer ── */}
      <footer style={{
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.78rem',
        paddingTop: 16,
        borderTop: '1px solid var(--border)',
      }}>
        SpamShield AI &nbsp;·&nbsp; Naive Bayes + TF-IDF &nbsp;·&nbsp;
        FastAPI Backend &nbsp;·&nbsp; React Frontend
      </footer>
    </div>
  );
}
