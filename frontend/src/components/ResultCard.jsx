import './ResultCard.css';

const fmt = (v) => `${(v * 100).toFixed(1)}%`;

export default function ResultCard({ result }) {
  if (!result) return null;

  const isSpam = result.label === 'SPAM';
  const modifier = isSpam ? 'spam' : 'ham';

  return (
    <div className={`glass result-card result-card--${modifier}`}>
      <div className="result-card__glow" />

      {/* Header */}
      <div className="result-card__header">
        <div className="result-card__icon">
          {isSpam ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          )}
        </div>
        <div>
          <div className="result-card__label">
            {isSpam ? '⚠️  Spam Detected' : '✅  Legitimate Message'}
          </div>
          <div className="result-card__verdict">
            {isSpam ? 'This is SPAM' : 'This is HAM'}
          </div>
        </div>
      </div>

      {/* Metric boxes */}
      <div className="result-card__metrics">
        <div className="metric-box">
          <div className="metric-box__value" style={{
            color: isSpam ? 'var(--spam-start)' : 'var(--ham-end)'
          }}>
            {fmt(result.confidence)}
          </div>
          <div className="metric-box__label">Confidence</div>
        </div>
        <div className="metric-box">
          <div className="metric-box__value" style={{ color: 'var(--spam-start)' }}>
            {fmt(result.spam_probability)}
          </div>
          <div className="metric-box__label">Spam Prob.</div>
        </div>
        <div className="metric-box">
          <div className="metric-box__value" style={{ color: 'var(--ham-end)' }}>
            {fmt(result.ham_probability)}
          </div>
          <div className="metric-box__label">Ham Prob.</div>
        </div>
      </div>

      {/* Probability bars */}
      <div className="result-card__bars">
        <div className="bar-row">
          <div className="bar-row__header">
            <span>Spam Probability</span>
            <span>{fmt(result.spam_probability)}</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill bar-fill--spam"
              style={{ width: `${result.spam_probability * 100}%` }}
            />
          </div>
        </div>
        <div className="bar-row">
          <div className="bar-row__header">
            <span>Ham Probability</span>
            <span>{fmt(result.ham_probability)}</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill bar-fill--ham"
              style={{ width: `${result.ham_probability * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
