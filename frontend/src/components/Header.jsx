import './Header.css';

export default function Header() {
  return (
    <header className="header fade-up">
      <div className="header__orb" />

      <div className="header__logo">
        {/* Shield icon */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      </div>

      <h1 className="header__title gradient-text">SpamShield AI</h1>
      <p className="header__subtitle">
        Paste any email or SMS text and our AI will instantly detect whether it's
        spam or legitimate — powered by Naive&nbsp;Bayes&nbsp;+&nbsp;TF&#8209;IDF.
      </p>

      <div className="header__badge">
        <span className="pulse-dot" />
        Model Active &nbsp;·&nbsp; ~97% Accuracy
      </div>
    </header>
  );
}
