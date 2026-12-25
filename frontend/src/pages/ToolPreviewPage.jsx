import { ArrowLeft, ArrowUpRight, Grid2X2 } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import tools from "../data/tools.js";

function ToolPreviewPage() {
  const { toolId } = useParams();
  const tool = tools.find((item) => item.id === toolId);

  if (!tool) {
    return <Navigate to="/" replace />;
  }

  const Icon = tool.icon;

  return (
    <main className="preview-page">
      <header className="preview-header">
        <Link className="brand" to="/" aria-label="OneHub dashboard">
          <span className="brand-mark"><Grid2X2 size={19} strokeWidth={2.2} /></span>
          <span>One<span>Hub</span></span>
        </Link>
      </header>
      <section className="preview-content">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to dashboard</Link>
        <div className={`app-icon preview-icon icon-${tool.tone}`}><Icon size={26} strokeWidth={1.8} /></div>
        <span className="preview-status"><span /> PLANNED FOR A FUTURE PHASE</span>
        <h1>{tool.name}</h1>
        <p>{tool.description}</p>
        <div className="preview-notice">
          This module is part of the OneHub roadmap, but its features are not implemented yet.
        </div>
        <Link className="primary-button" to="/">
          Return to OneHub <ArrowUpRight size={16} />
        </Link>
      </section>
    </main>
  );
}

export default ToolPreviewPage;
