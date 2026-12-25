import { Grid2X2 } from "lucide-react";
import { Link } from "react-router-dom";

function AuthShell({ title, description, alternateText, alternateLabel, alternateTo, children }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link className="brand" to="/" aria-label="OneHub dashboard">
          <span className="brand-mark"><Grid2X2 size={19} strokeWidth={2.2} /></span>
          <span>One<span>Hub</span></span>
        </Link>
      </header>

      <main className="auth-main">
        <section className="auth-card">
          <div className="auth-card-mark"><Grid2X2 size={20} /></div>
          <p className="auth-eyebrow">YOUR PERSONAL WORKSPACE</p>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <p className="auth-alternate">
            {alternateText} <Link to={alternateTo}>{alternateLabel}</Link>
          </p>
        </section>
        <p className="auth-footer">OneHub · All your tools in one place</p>
      </main>
    </div>
  );
}

export default AuthShell;
