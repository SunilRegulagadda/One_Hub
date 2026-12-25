import { Link, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AuthLoading() {
  return (
    <main className="auth-state-page" role="status" aria-live="polite">
      <div className="auth-state-card">
        <span className="auth-spinner" aria-hidden="true" />
        <p>Checking your OneHub session…</p>
      </div>
    </main>
  );
}

function AuthUnavailable({ message, onRetry }) {
  return (
    <main className="auth-state-page">
      <section className="auth-state-card" role="alert">
        <h1>We couldn’t verify your session</h1>
        <p>{message}</p>
        <button className="auth-submit" type="button" onClick={onRetry}>
          Try again
        </button>
        <Link className="auth-state-link" to="/login">Go to login</Link>
      </section>
    </main>
  );
}

export function RequireAuth() {
  const { user, loading, authError, refreshSession } = useAuth();

  if (loading) {
    return <AuthLoading />;
  }

  if (authError) {
    return <AuthUnavailable message={authError} onRetry={refreshSession} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function RedirectAuthenticated() {
  const { user, loading } = useAuth();

  if (loading) {
    return <AuthLoading />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
