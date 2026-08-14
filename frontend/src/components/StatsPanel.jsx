import { useEffect, useState } from 'react';
import './StatsPanel.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const pct = (v) => (v !== undefined ? `${(v * 100).toFixed(1)}%` : '—');

export default function StatsPanel() {
  const [stats, setStats]   = useState(null);
  const [error, setError]   = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/stats`)
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, []);

  return (
    <div className="glass stats-panel fade-up" style={{ animationDelay: '0.2s' }}>
      <div className="stats-panel__header">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4"  />
          <line x1="6"  y1="20" x2="6"  y2="14" />
        </svg>
        <div>
          <div className="stats-panel__title">Model Performance</div>
          <div className="stats-panel__subtitle">
            Naive Bayes + TF-IDF · SMS Spam Collection
          </div>
        </div>
      </div>

      {error ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          ⚠️  Could not load stats — make sure the backend is running.
        </p>
      ) : loading ? (
        <div className="stats-panel__grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card">
              <div className="skeleton" style={{ height: 32, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 12, width: '60%', margin: '0 auto' }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="stats-panel__grid">
            {[
              { label: 'Accuracy',  value: pct(stats?.accuracy)  },
              { label: 'Precision', value: pct(stats?.precision) },
              { label: 'Recall',    value: pct(stats?.recall)    },
              { label: 'F1 Score',  value: pct(stats?.f1)        },
            ].map(({ label, value }) => (
              <div className="stat-card" key={label}>
                <div className="stat-card__value">{value}</div>
                <div className="stat-card__label">{label}</div>
              </div>
            ))}
          </div>

          <div className="stats-panel__footer">
            <span>Train: <strong>{stats?.train_samples?.toLocaleString()}</strong></span>
            <span>Test: <strong>{stats?.test_samples?.toLocaleString()}</strong></span>
            <span>SPAM: <strong>{stats?.spam_count?.toLocaleString()}</strong></span>
            <span>HAM: <strong>{stats?.ham_count?.toLocaleString()}</strong></span>
          </div>
        </>
      )}
    </div>
  );
}
