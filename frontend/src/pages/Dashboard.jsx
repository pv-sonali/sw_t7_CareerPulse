import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Dashboard.css";

const statuses = ["Applied", "Under Review", "Interview", "Selected", "Rejected"];

const formatDate = (date) => {
  if (!date) return "Date not set";

  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? "Date not set"
    : parsedDate.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const getApplicationError = (requestError) =>
  requestError.response?.data?.message ||
  "We couldn't load your applications. Please try again.";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestApplications = useCallback(
    async () => (await api.get("/applications")).data.applications,
    []
  );

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setApplications(await requestApplications());
    } catch (requestError) {
      setError(getApplicationError(requestError));
    } finally {
      setLoading(false);
    }
  }, [requestApplications]);

  useEffect(() => {
    let active = true;

    requestApplications()
      .then((items) => {
        if (active) setApplications(items);
      })
      .catch((requestError) => {
        if (active) setError(getApplicationError(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestApplications]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const counts = statuses.reduce((result, status) => {
    result[status] = applications.filter(
      (application) => application.status === status
    ).length;
    return result;
  }, {});
  const totalApplications = applications.length;
  const inProgress = counts.Applied + counts["Under Review"];
  const maxStatusCount = Math.max(1, ...Object.values(counts));
  const recentApplications = applications.slice(0, 5);

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" to="/dashboard" aria-label="CareerPulse home">
          <span className="brand-mark">C</span>
          <span>Career<span>Pulse</span></span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <Link className="dashboard-nav-link active" to="/dashboard" aria-current="page">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            Overview
          </Link>
          <a className="dashboard-nav-link" href="#recent-applications">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5h10M7 8.5h10M7 12.5h6M5 2.5h14a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2-3-2-2 2v-19a1 1 0 0 1 1-1Z" />
            </svg>
            Applications
          </a>
          <Link className="dashboard-nav-link" to="/profile">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20c.7-3.1 3.3-5 7-5s6.3 1.9 7 5" />
            </svg>
            My profile
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </span>
            <span className="sidebar-user-copy">
              <strong>{user?.name || "Career seeker"}</strong>
              <small>{user?.email || "Your workspace"}</small>
            </span>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 17l5-5-5-5M15 12H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <span>Workspace <span className="breadcrumb-divider">/</span> Overview</span>
          <Link className="topbar-profile-link" to="/profile">Manage profile <span aria-hidden="true">↗</span></Link>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome">
            <div className="welcome-copy">
              <p className="eyebrow">YOUR CAREER, IN FOCUS</p>
              <h1>Good to see you, {user?.name?.split(" ")[0] || "there"}.</h1>
              <p>Every opportunity starts with a single step. Keep your momentum going.</p>
              <Link className="welcome-action" to="/profile">
                Update your profile <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-spark">✦</div>
              <div className="art-card">
                <span className="art-card-icon">↗</span>
                <span className="art-card-lines"><i /><i /><i /></span>
              </div>
            </div>
          </section>

          <section className="dashboard-section" aria-labelledby="activity-heading">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR PROGRESS</p>
                <h2 id="activity-heading">Application overview</h2>
              </div>
              {loading && <span className="loading-label">Refreshing…</span>}
            </div>

            {error && (
              <div className="dashboard-error" role="alert">
                <span>{error}</span>
                <button onClick={loadApplications} disabled={loading}>Try again</button>
              </div>
            )}

            <div className="stats-grid" aria-live="polite">
              <article className="stat-card">
                <span className="stat-icon stat-icon-blue" aria-hidden="true">↗</span>
                <span className="stat-label">Applications</span>
                <strong className="stat-value">{loading ? "—" : totalApplications}</strong>
                <span className="stat-note">Total tracked</span>
              </article>
              <article className="stat-card">
                <span className="stat-icon stat-icon-violet" aria-hidden="true">◷</span>
                <span className="stat-label">In progress</span>
                <strong className="stat-value">{loading ? "—" : inProgress}</strong>
                <span className="stat-note">Applied or under review</span>
              </article>
              <article className="stat-card">
                <span className="stat-icon stat-icon-amber" aria-hidden="true">✦</span>
                <span className="stat-label">Interviews</span>
                <strong className="stat-value">{loading ? "—" : counts.Interview}</strong>
                <span className="stat-note">Keep preparing</span>
              </article>
              <article className="stat-card">
                <span className="stat-icon stat-icon-green" aria-hidden="true">✓</span>
                <span className="stat-label">Offers</span>
                <strong className="stat-value">{loading ? "—" : counts.Selected}</strong>
                <span className="stat-note">Selected opportunities</span>
              </article>
            </div>
          </section>

          <div className="dashboard-lower-grid">
            <section className="dashboard-panel status-panel" aria-labelledby="status-heading">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">AT A GLANCE</p>
                  <h2 id="status-heading">Application status</h2>
                </div>
              </div>
              {loading ? (
                <p className="panel-message">Loading your status…</p>
              ) : totalApplications === 0 ? (
                <div className="panel-empty">
                  <span className="empty-icon" aria-hidden="true">◎</span>
                  <strong>Your progress starts here</strong>
                  <p>Track applications to see your status breakdown.</p>
                </div>
              ) : (
                <div className="status-list">
                  {statuses.map((status) => (
                    <div className="status-row" key={status}>
                      <span className={`status-dot status-dot-${status.toLowerCase().replaceAll(" ", "-")}`} />
                      <span className="status-name">{status}</span>
                      <span className="status-count">{counts[status]}</span>
                      <span className="status-track" aria-hidden="true">
                        <span
                          className={`status-fill status-fill-${status.toLowerCase().replaceAll(" ", "-")}`}
                          style={{ width: `${(counts[status] / maxStatusCount) * 100}%` }}
                        />
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="dashboard-panel recent-panel" id="recent-applications" aria-labelledby="recent-heading">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">LATEST UPDATES</p>
                  <h2 id="recent-heading">Recent applications</h2>
                </div>
                <span className="recent-count">Latest 5</span>
              </div>
              {loading ? (
                <p className="panel-message">Loading your applications…</p>
              ) : recentApplications.length === 0 ? (
                <div className="panel-empty recent-empty">
                  <span className="empty-icon" aria-hidden="true">▤</span>
                  <strong>No applications yet</strong>
                  <p>Your tracked opportunities will appear here.</p>
                </div>
              ) : (
                <div className="application-list">
                  {recentApplications.map((application) => (
                    <article className="application-row" key={application._id}>
                      <span className="company-avatar" aria-hidden="true">
                        {(application.companyName || "?").slice(0, 1).toUpperCase()}
                      </span>
                      <div className="application-copy">
                        <strong>{application.jobTitle}</strong>
                        <span>{application.companyName}{application.jobLocation ? ` · ${application.jobLocation}` : ""}</span>
                      </div>
                      <span className={`application-status status-badge-${(application.status || "applied").toLowerCase().replaceAll(" ", "-")}`}>
                        {application.status || "Applied"}
                      </span>
                      <time className="application-date" dateTime={application.applicationDate || undefined}>
                        {formatDate(application.applicationDate)}
                      </time>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
          <footer className="dashboard-footer">A little progress each day adds up to big results.</footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
