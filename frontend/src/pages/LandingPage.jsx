import { Check, Layers3, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import tools from "../data/tools.js";

function LandingPage() {
  const { user } = useAuth();

  return (
    <main className="home-dashboard">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <span className="home-hero-kicker"><Sparkles size={14} /> YOUR PERSONAL PRODUCTIVITY SPACE</span>
          <h1 id="home-title">Welcome to OneHub<span>.</span></h1>
          <p className="home-hero-greeting">Good to see you, {user.name.split(/\s+/)[0]}.</p>
          <p className="home-hero-description">
            A calmer way to stay on top of everyday life. OneHub brings your finances, tasks,
            notes, shopping and learning together in one secure workspace.
          </p>
          <div className="home-hero-trust">
            <span><Layers3 size={15} /> Five focused managers</span>
            <span>One space, all yours</span>
          </div>
        </div>
        <div className="home-hero-visual" aria-hidden="true">
          <div className="home-orbit home-orbit-outer" />
          <div className="home-orbit home-orbit-inner" />
          <div className="home-visual-core"><span className="app-brand-mark"><Layers3 size={27} /></span></div>
          <div className="home-float-card home-float-finance"><span className="home-float-dot dot-violet" /> Plan with clarity</div>
          <div className="home-float-card home-float-focus"><span className="home-float-dot dot-cyan" /> Make steady progress</div>
          <span className="home-visual-spark spark-top">✦</span>
          <span className="home-visual-spark spark-bottom">✳</span>
        </div>
      </section>

      <section className="home-tools-section" aria-labelledby="tools-title">
        <header className="home-section-heading">
          <div>
            <span className="home-section-kicker">YOUR TOOLKIT</span>
            <h2 id="tools-title">Everything has its place</h2>
            <p>Choose a manager from the left sidebar whenever you’re ready to jump in.</p>
          </div>
          <span className="home-tool-count">05 <span>MANAGERS</span></span>
        </header>

        <div className="home-tool-grid">
          {tools.map(({ id, name, description, icon: Icon }) => (
            <article className={`home-tool-card tool-${id}`} key={id}>
              <div className="home-tool-card-top">
                <span className="home-tool-icon"><Icon size={20} strokeWidth={1.8} /></span>
                <span className="home-tool-ready"><Check size={12} /> READY</span>
              </div>
              <h3>{name}</h3>
              <p>{description}</p>
              <span className="home-tool-hint">Open from the sidebar</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="home-dashboard-footer">
        <span>ONEHUB</span>
        <p>Less switching. More space for what matters.</p>
      </footer>
    </main>
  );
}

export default LandingPage;
