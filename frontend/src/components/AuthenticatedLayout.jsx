import { useCallback, useRef, useState } from "react";
import {
  Grid2X2,
  LogOut,
  Menu,
  UserRound,
  X
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import getApiErrorMessage from "../lib/apiError";
import tools from "../data/tools";

const pages = [
  { to: "/", label: "Home", icon: Grid2X2, end: true, id: "home" },
  ...tools.map(({ id, name, icon }) => ({
    id,
    to: id === "expenses" ? "/expenses" :
      id === "tasks" ? "/tasks" :
        id === "notes" ? "/notes" :
          id === "shopping" ? "/shopping" : "/learning",
    label: name,
    icon
  }))
];

function pageTitle(pathname) {
  if (pathname.startsWith("/expenses")) return "Expense Manager";
  if (pathname.startsWith("/tasks")) return "Task Manager";
  if (pathname.startsWith("/notes")) return "Notes Manager";
  if (pathname.startsWith("/shopping")) return "Shopping Manager";
  if (pathname.startsWith("/learning")) return "Learning Manager";
  return "Your workspace";
}

function getUserInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";
}

function AuthenticatedLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const beforeNavigateRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const appMainRef = useRef(null);
  const pointerActivationRef = useRef(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navigationCollapsed, setNavigationCollapsed] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const registerBeforeNavigate = useCallback((handler) => {
    beforeNavigateRef.current = handler;
    return () => {
      if (beforeNavigateRef.current === handler) {
        beforeNavigateRef.current = null;
      }
    };
  }, []);

  async function canLeaveCurrentPage() {
    return beforeNavigateRef.current ? beforeNavigateRef.current() : true;
  }

  function closeMobileNavigation() {
    setMobileOpen(false);
    if (window.matchMedia("(max-width: 700px)").matches) {
      window.requestAnimationFrame(() => mobileMenuRef.current?.focus());
    }
  }

  function completeNavigation() {
    if (window.matchMedia("(max-width: 700px)").matches) {
      closeMobileNavigation();
      return;
    }

    setNavigationCollapsed(true);
    closeMobileNavigation();
    window.requestAnimationFrame(() => appMainRef.current?.focus());
  }

  function handleNavigation(event, destination) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    setAccountOpen(false);
    if (!beforeNavigateRef.current || destination === location.pathname) {
      completeNavigation();
      return;
    }
    event.preventDefault();
    void canLeaveCurrentPage().then((mayLeave) => {
      if (mayLeave) {
        navigate(destination);
        completeNavigation();
      } else {
        closeMobileNavigation();
      }
    });
  }

  async function handleLogout() {
    if (loggingOut || !(await canLeaveCurrentPage())) {
      return;
    }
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
    <div
      className="app-shell"
      onPointerDownCapture={() => { pointerActivationRef.current = true; }}
      onPointerUpCapture={() => { pointerActivationRef.current = false; }}
      onPointerCancelCapture={() => { pointerActivationRef.current = false; }}
    >
      {mobileOpen && (
        <button
          className="app-sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`app-sidebar${mobileOpen ? " is-mobile-open" : ""}${navigationCollapsed ? " is-navigation-collapsed" : ""}`}
        aria-label="Main navigation"
        onMouseLeave={() => setNavigationCollapsed(false)}
        onFocusCapture={() => {
          if (!pointerActivationRef.current) {
            setNavigationCollapsed(false);
          }
        }}
      >
        <Link className="app-sidebar-brand" to="/" onClick={(event) => handleNavigation(event, "/")} aria-label="OneHub home">
          <span className="app-brand-mark"><Grid2X2 size={18} strokeWidth={2.2} /></span>
          <span className="app-brand-name">One<span>Hub</span></span>
        </Link>

        <p className="app-sidebar-label">WORKSPACE</p>
        <nav className="app-sidebar-nav">
          {pages.map(({ id, to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              aria-label={label}
              className={({ isActive }) => `app-sidebar-link tool-${id}${isActive ? " is-active" : ""}`}
              onClick={(event) => handleNavigation(event, to)}
            >
              <Icon size={19} strokeWidth={1.9} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar-bottom">
          {accountOpen && (
            <section className="app-account-popover" aria-label="Account details">
              <span className="app-account-avatar">{getUserInitials(user.name)}</span>
              <div>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
            </section>
          )}
          {logoutError && <p className="app-logout-error" role="alert">{logoutError}</p>}
          <button
            className={`app-sidebar-link app-account-link${accountOpen ? " is-active" : ""}`}
            type="button"
            title="Account"
            aria-label="Account"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((open) => !open)}
          >
            <UserRound size={19} strokeWidth={1.9} />
            <span>Account</span>
          </button>
          <button
            className="app-sidebar-link app-logout-link"
            type="button"
            title="Sign out"
            aria-label="Sign out"
            disabled={loggingOut}
            onClick={handleLogout}
          >
            <LogOut size={19} strokeWidth={1.9} />
            <span>{loggingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </aside>

      <div ref={appMainRef} className="app-main" tabIndex="-1">
        <header className="app-topbar">
          <button
            ref={mobileMenuRef}
            className="app-mobile-menu"
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="app-topbar-heading">
            <span>ONEHUB WORKSPACE</span>
            <strong>{pageTitle(location.pathname)}</strong>
          </div>
          <div className="app-topbar-user">
            <span className="app-topbar-avatar">{getUserInitials(user.name)}</span>
            <span className="app-topbar-user-name">{user.name}</span>
          </div>
        </header>
        <div className="app-route-content">
          <Outlet context={{ registerBeforeNavigate }} />
        </div>
      </div>
    </div>
  );
}

export default AuthenticatedLayout;
