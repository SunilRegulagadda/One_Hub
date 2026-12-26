import { CircleDollarSign, Grid2X2, GraduationCap, ListTodo, NotebookPen, ShoppingBasket } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { id: "expenses", label: "Expense Manager", icon: CircleDollarSign },
  { id: "tasks", label: "Task Manager", icon: ListTodo },
  { id: "notes", label: "Notes Manager", icon: NotebookPen },
  { id: "shopping", label: "Shopping Manager", icon: ShoppingBasket },
  { id: "learning", label: "Learning Manager", icon: GraduationCap }
];

function AuthShell({ title, description, alternateText, alternateLabel, alternateTo, children }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link className="auth-brand" to="/" aria-label="OneHub home">
          <span className="auth-brand-mark"><Grid2X2 size={18} strokeWidth={2.2} /></span>
          <span>One<span>Hub</span></span>
        </Link>
        <span className="auth-header-note"><ShoppingBasket size={14} /> One secure workspace</span>
      </header>

      <main className="auth-main">
        <section className="auth-story">
          <span className="auth-story-kicker"><span /> ONEHUB — ALL YOUR TOOLS IN ONE PLACE</span>
          <h2>More focus.<br />Less <span>switching.</span></h2>
          <p>Manage your expenses, organize tasks, save notes, plan shopping and track your learning — all from one platform.</p>
          <div className="auth-feature-list">
            {features.map(({ id, label, icon: Icon }) => (
              <span className={`auth-feature tool-${id}`} key={id}>
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
          <div className="auth-story-orbit auth-story-orbit-one" />
          <div className="auth-story-orbit auth-story-orbit-two" />
          <div className="auth-story-glass"><Grid2X2 size={24} /></div>
        </section>

        <section className="auth-card">
          <span className="auth-form-kicker">YOUR PERSONAL WORKSPACE</span>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <p className="auth-alternate">
            {alternateText} <Link to={alternateTo}>{alternateLabel}</Link>
          </p>
          <p className="auth-footer">By continuing, you agree to keep your OneHub workspace secure.</p>
        </section>
      </main>
    </div>
  );
}

export default AuthShell;
