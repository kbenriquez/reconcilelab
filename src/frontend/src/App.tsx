import { useState } from "react";
import DatasetProfiler from "./DatasetProfiler";

type WorkspaceView = "overview" | "activity";

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>("overview");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#main" aria-label="ReconcileLab home">
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span className="brand-copy">
            <strong>ReconcileLab</strong>
            <small>DATA QUALITY WORKSPACE</small>
          </span>
        </a>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="primary-nav" role="tablist" aria-label="Workspace views">
          <button
            id="overview-tab"
            className={activeView === "overview" ? "nav-item is-active" : "nav-item"}
            type="button"
            role="tab"
            aria-selected={activeView === "overview"}
            aria-controls="workspace-panel"
            onClick={() => setActiveView("overview")}
          >
            <span className="nav-icon" aria-hidden="true">
              ◫
            </span>
            Overview
          </button>
          <button
            id="activity-tab"
            className={activeView === "activity" ? "nav-item is-active" : "nav-item"}
            type="button"
            role="tab"
            aria-selected={activeView === "activity"}
            aria-controls="workspace-panel"
            onClick={() => setActiveView("activity")}
          >
            <span className="nav-icon" aria-hidden="true">
              ◷
            </span>
            Activity
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="preview-label">
            <span className="preview-dot" />
            Frontend preview
          </div>
          <p>Upload a CSV to inspect its structure and data quality.</p>
        </div>
      </aside>

      <main className="main-content" id="main">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span aria-hidden="true">/</span>{" "}
            {activeView === "overview" ? "Overview" : "Activity"}
          </div>
          <div className="topbar-right">
            <span className="release-pill">FOUNDATION RELEASE</span>
            <span className="profile-mark" aria-label="ReconcileLab workspace">
              RL
            </span>
          </div>
        </header>

        <section
          className="page-content"
          id="workspace-panel"
          role="tabpanel"
          aria-labelledby={`${activeView}-tab`}
        >
          {activeView === "overview" ? <OverviewView /> : <ActivityView />}
        </section>

        <footer className="footer">
          <span>RECONCILELAB</span>
          <span>BUILDING CONFIDENCE IN YOUR DATA</span>
        </footer>
      </main>
    </div>
  );
}

function OverviewView() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">THE DATA QUALITY WORKSPACE</p>
          <h1>
            See what matches.
            <br />
            <span>Find what doesn&apos;t.</span>
          </h1>
          <p className="hero-description">
            Compare records across systems, understand data quality, and
            investigate differences with a clear trail back to the source.
          </p>
          <div className="hero-note">
            <span className="note-check" aria-hidden="true">
              ✓
            </span>
            A clear view of your data starts here.
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="visual-glow" />
          <div className="data-card source-card">
            <div className="data-card-heading">
              <span className="file-mark source-mark">A</span>
              <span>
                <strong>Source data</strong>
                <small>ORDERS_SOURCE.CSV</small>
              </span>
            </div>
            <div className="data-row">
              <span>Order 1048</span>
              <strong>$240.00</strong>
            </div>
            <div className="data-row">
              <span>Order 1049</span>
              <strong>$118.50</strong>
            </div>
            <div className="data-row muted-row">
              <span>Order 1050</span>
              <strong>$86.00</strong>
            </div>
          </div>
          <div className="comparison-mark">⇄</div>
          <div className="data-card target-card">
            <div className="data-card-heading">
              <span className="file-mark target-mark">B</span>
              <span>
                <strong>Target data</strong>
                <small>ORDERS_TARGET.CSV</small>
              </span>
            </div>
            <div className="data-row">
              <span>Order 1048</span>
              <strong>$240.00</strong>
            </div>
            <div className="data-row mismatch-row">
              <span>Order 1049</span>
              <strong>$108.50</strong>
            </div>
            <div className="data-row muted-row">
              <span>Order 1050</span>
              <strong>Missing</strong>
            </div>
          </div>
          <div className="visual-caption">TWO SOURCES. ONE CLEAR PICTURE.</div>
        </div>
      </section>

      <DatasetProfiler />

      <section className="metrics-section" aria-label="Workspace summary">
        <div className="metric-card">
          <span className="metric-label">COMPARISONS RUN</span>
          <strong>—</strong>
          <span className="metric-detail">No runs yet</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">RECORDS REVIEWED</span>
          <strong>—</strong>
          <span className="metric-detail">Waiting for your data</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">ISSUES IDENTIFIED</span>
          <strong>—</strong>
          <span className="metric-detail">Nothing to report yet</span>
        </div>
      </section>

      <section className="workspace-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h2>Recent comparisons</h2>
          </div>
          <span className="section-count">0 TOTAL</span>
        </div>

        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            ⇄
          </div>
          <h3>Your first comparison starts here</h3>
          <p>
            Once dataset intake is available, your saved comparisons and their
            results will appear in this space.
          </p>
          <span className="coming-soon-pill">CSV PROFILING AVAILABLE</span>
        </div>
      </section>

      <section className="next-step-card">
        <div className="next-step-icon" aria-hidden="true">
          ↗
        </div>
        <div>
          <p className="eyebrow">UP NEXT</p>
          <h2>Bring your data into ReconcileLab</h2>
          <p>
            The next milestone adds safe CSV upload, parsing, and a profile of
            each dataset before records are compared.
          </p>
        </div>
      </section>
    </>
  );
}

function ActivityView() {
  return (
    <section className="activity-view">
      <p className="eyebrow">WORKSPACE HISTORY</p>
      <h1>Activity</h1>
      <p className="activity-intro">
        Follow dataset imports, comparison runs, and changes to your workspace.
      </p>
      <div className="empty-state activity-empty-state">
        <div className="empty-icon" aria-hidden="true">
          ◷
        </div>
        <h2>No activity to show yet</h2>
        <p>
          Your workspace history will appear here after you start importing and
          comparing datasets.
        </p>
      </div>
    </section>
  );
}
