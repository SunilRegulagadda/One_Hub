import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  CircleHelp,
  Grid2X2,
  LayoutDashboard,
  Layers3
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import getApiErrorMessage from "../lib/apiError";
import tools from "../data/tools.js";

const availableToolIds = ["expenses", "tasks", "notes", "shopping"];

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="OneHub dashboard">
      <span className="brand-mark"><Grid2X2 size={19} strokeWidth={2.2} /></span>
      <span>One<span>Hub</span></span>
    </Link>
  );
}

function getUserInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";
}

function LandingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setLogoutError("");
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(getApiErrorMessage(error, "Unable to log out. Please try again."));
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="hub-app">
      <header className="topbar">
        <Brand />
        <div className="topbar-actions">
          <div className="workspace-label">
            <BriefcaseBusiness size={15} />
            <span>Personal workspace</span>
          </div>
          <div className="profile-menu-wrap">
            <button
              className="profile-placeholder profile-trigger"
              type="button"
              aria-label="Account menu"
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((isOpen) => !isOpen)}
            >
              <span className="profile-avatar">{getUserInitials(user.name)}</span>
              <span className="profile-copy">
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </span>
              <ChevronDown className="profile-chevron" size={16} />
            </button>
            {profileMenuOpen && (
              <div className="profile-menu">
                <p className="profile-menu-email">{user.email}</p>
                {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
                <button
                  className="profile-signout"
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="hub-layout">
        <aside className="sidebar">
          <div className="sidebar-section-label">WORKSPACE</div>
          <nav className="sidebar-nav" aria-label="Workspace navigation">
            <a className="sidebar-link is-active" href="#overview">
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </a>
            <a className="sidebar-link" href="#apps">
              <Grid2X2 size={18} />
              <span>Applications</span>
            </a>
            <a className="sidebar-link" href="#about">
              <CircleHelp size={18} />
              <span>About OneHub</span>
            </a>
          </nav>

          <div className="sidebar-note">
            <span className="sidebar-note-icon"><Layers3 size={17} /></span>
            <strong>Everything, in its place.</strong>
            <p>Your productivity tools are coming together in one workspace.</p>
          </div>
          <div className="sidebar-footer">ONEHUB WORKSPACE <span>•</span> PHASE 1</div>
        </aside>

        <main className="dashboard-main">
          <section className="welcome-panel" id="overview" aria-labelledby="welcome-title">
            <div className="welcome-content">
              <div className="eyebrow"><span className="eyebrow-mark" /> YOUR PERSONAL WORKSPACE</div>
              <h1 id="welcome-title">Welcome to OneHub</h1>
              <p>
                A clearer place for the things you do every day. Explore your productivity tools
                and find what you need, all from one dashboard.
              </p>
              <a className="primary-button" href="#apps">
                Explore your apps <ArrowRight size={17} />
              </a>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="welcome-art-ring ring-one" />
              <div className="welcome-art-ring ring-two" />
              <div className="welcome-art-tile"><Grid2X2 size={34} strokeWidth={1.7} /></div>
              <span className="art-spark spark-one">✦</span>
              <span className="art-spark spark-two">✳</span>
            </div>
          </section>

          <section className="apps-section" id="apps" aria-labelledby="apps-title">
            <div className="section-heading">
              <div>
                <div className="eyebrow">YOUR TOOLKIT</div>
                <h2 id="apps-title">Your applications</h2>
                <p>Five purpose-built tools, with one home to start from.</p>
              </div>
              <span className="app-count"><Grid2X2 size={15} /> 4 available · 1 planned</span>
            </div>

            <div className="apps-grid">
              {tools.map(({ id, name, description, icon: Icon, tone }) => (
                <article className="app-card" key={id}>
                  <div className="app-card-top">
                    <span className={`app-icon icon-${tone}`}><Icon size={22} strokeWidth={1.9} /></span>
                    <span className={`status-label${availableToolIds.includes(id) ? " status-available" : ""}`}>
                      <span /> {availableToolIds.includes(id) ? "Available" : "Planned"}
                    </span>
                  </div>
                  <h3>{name}</h3>
                  <p>{description}</p>
                  <Link
                    className="card-link"
                    to={
                      id === "expenses" ? "/expenses" :
                        id === "tasks" ? "/tasks" :
                          id === "notes" ? "/notes" :
                            id === "shopping" ? "/shopping" : `/tools/${id}`
                    }
                  >
                    {availableToolIds.includes(id) ? "Open manager" : "Learn more"} <ArrowUpRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section className="about-panel" id="about">
            <span className="about-icon"><Layers3 size={18} /></span>
            <div>
              <h2>One workspace, built around you</h2>
              <p>
                Expense, Task, Notes, and Shopping Managers are ready to use. Learning Manager is
                still being developed for the OneHub platform.
              </p>
            </div>
            <span className="about-decoration" aria-hidden="true">ONE HUB, MANY POSSIBILITIES</span>
          </section>

          <footer className="dashboard-footer">
            <Brand />
            <span>All your tools in one place.</span>
            <span>OneHub · Initial setup</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default LandingPage;
