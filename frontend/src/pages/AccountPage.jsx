import { useState } from "react";
import { LogOut, Mail, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import getApiErrorMessage from "../lib/apiError";

function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (loggingOut) return;

    setLogoutError("");
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(getApiErrorMessage(error, "Unable to log out. Please try again."));
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className="account-page">
      <header className="account-page-heading">
        <span className="account-page-kicker">YOUR PROFILE</span>
        <h1>My Account</h1>
        <p>View the details associated with your OneHub account.</p>
      </header>

      <section className="account-profile-card" aria-labelledby="account-profile-title">
        <div className="account-profile-summary">
          <span className="account-profile-avatar" aria-hidden="true">
            <UserRound size={28} strokeWidth={1.7} />
          </span>
          <div>
            <h2 id="account-profile-title">{user.name}</h2>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="account-details">
          <div className="account-detail-item">
            <span className="account-detail-icon" aria-hidden="true"><UserRound size={17} /></span>
            <div>
              <span className="account-detail-label">Username</span>
              <strong>{user.name}</strong>
            </div>
          </div>
          <div className="account-detail-item">
            <span className="account-detail-icon" aria-hidden="true"><Mail size={17} /></span>
            <div>
              <span className="account-detail-label">Email address</span>
              <strong>{user.email}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="account-signout-card" aria-labelledby="account-signout-title">
        <div>
          <h2 id="account-signout-title">Sign out</h2>
          <p>End your current OneHub session on this device.</p>
          {logoutError && <p className="account-logout-error" role="alert">{logoutError}</p>}
        </div>
        <button
          className="account-signout-button"
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
        >
          <LogOut size={17} />
          {loggingOut ? "Signing out…" : "Log out"}
        </button>
      </section>
    </main>
  );
}

export default AccountPage;
