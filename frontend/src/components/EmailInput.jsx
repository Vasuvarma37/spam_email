import { useState } from 'react';
import './EmailInput.css';

const SAMPLE_EMAILS = {
  spam: [
    {
      label: '🎰 Prize Scam',
      text: `Congratulations! You've been selected as our LUCKY WINNER! 🎉 Click here to claim your FREE iPhone 15 Pro & $5,000 cash prize! Limited time offer — Act NOW before it expires! Call 1-800-WIN-BIG or visit: http://free-prize-claim.xyz?ref=winner`,
    },
    {
      label: '💊 Pharma Spam',
      text: `UNBELIEVABLE DEAL! Get Viagra, Cialis, Ambien & more — NO PRESCRIPTION NEEDED! 80% OFF retail price. Discreet shipping guaranteed. Order NOW: http://cheapmeds247.biz — Reply STOP to unsubscribe.`,
    },
    {
      label: '💰 Nigerian Prince',
      text: `Dear Friend, I am Prince Kofi Mensah from Nigeria. I have $47 million USD in an offshore account and need your help to transfer the funds. You will receive 40% commission. Please reply urgently with your bank details. God bless you.`,
    },
  ],
  ham: [
    {
      label: '📅 Meeting Request',
      text: `Hi Sarah, Hope you're doing well! I wanted to check if you're available for a quick 30-minute sync tomorrow afternoon around 3 PM? We need to go over the Q4 roadmap and align on priorities before the board meeting. Let me know if that works, otherwise happy to find another time. Thanks!`,
    },
    {
      label: '📦 Order Update',
      text: `Your Amazon order #112-3456789-0123456 has been shipped! Your package containing "Wireless Headphones" is on its way and expected to arrive by Thursday, August 15. You can track your shipment using tracking number: 1Z999AA10123456784.`,
    },
  ],
};

export default function EmailInput({ onAnalyze, isLoading }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isLoading) onAnalyze(text);
  };

  const loadSample = (sample) => setText(sample.text);

  return (
    <div className="glass input-card fade-up" style={{ animationDelay: '0.1s' }}>
      <form onSubmit={handleSubmit}>
        {/* Label row */}
        <div className="input-card__label">
          <span className="input-card__label-text">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            Email / SMS Content
          </span>
          <span className="input-card__char-count">{text.length} chars</span>
        </div>

        {/* Textarea */}
        <textarea
          id="email-input"
          className="input-card__textarea"
          placeholder="Paste your email or SMS message here…&#10;&#10;e.g. 'Congratulations! You've won a free iPhone! Click here to claim your prize now!'"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          disabled={isLoading}
        />

        {/* Sample chips */}
        <div className="input-card__samples">
          <span className="input-card__samples-label">Try a sample:</span>
          {SAMPLE_EMAILS.spam.map((s) => (
            <button
              key={s.label}
              type="button"
              className="chip chip--spam"
              onClick={() => loadSample(s)}
              disabled={isLoading}
            >
              {s.label}
            </button>
          ))}
          {SAMPLE_EMAILS.ham.map((s) => (
            <button
              key={s.label}
              type="button"
              className="chip chip--ham"
              onClick={() => loadSample(s)}
              disabled={isLoading}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="input-card__actions">
          <button
            type="button"
            className="input-card__clear"
            onClick={() => setText('')}
            disabled={!text || isLoading}
          >
            ✕ Clear
          </button>

          <button
            id="analyze-btn"
            type="submit"
            className="btn-primary"
            disabled={!text.trim() || isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner" />
                Analyzing…
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                Analyze Email
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
