import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

function Dashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const name = user?.name?.trim();
  const greetingName = name ? name.split(/\s+/)[0] : "there";
  const initials = name
    ? name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "CP";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="#overview" aria-label="CareerPulse overview">
          <span className="dashboard-brand-mark">C</span>
          <span>CareerPulse</span>
        </a>

        <p className="dashboard-nav-label">WORKSPACE</p>
        <nav className="dashboard-nav" aria-label="Dashboard sections">
          <a className="dashboard-nav-link is-active" href="#overview">
            <span className="dashboard-nav-icon" aria-hidden="true">⌂</span>
            Overview
          </a>
          <a className="dashboard-nav-link" href="#applications">
            <span className="dashboard-nav-icon" aria-hidden="true">▤</span>
            Applications
          </a>
          <a className="dashboard-nav-link" href="#career-guidance">
            <span className="dashboard-nav-icon" aria-hidden="true">✳</span>
            Career guidance
          </a>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-user">
            <span className="dashboard-avatar">{initials}</span>
            <span className="dashboard-user-copy">
              <strong>{name || "Career explorer"}</strong>
              <small>Career explorer</small>
            </span>
          </div>
          <button className="dashboard-logout" onClick={handleLogout} type="button">
            <span aria-hidden="true">↪</span>
            Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <span>Workspace <span aria-hidden="true">/</span> Overview</span>
          <span className="dashboard-topbar-status">
            <span className="dashboard-status-dot" />
            Your next chapter starts here
          </span>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome" id="overview">
            <div>
              <p className="dashboard-eyebrow">YOUR CAREER, IN MOTION</p>
              <h1>Welcome back, {greetingName}.</h1>
              <p className="dashboard-intro">
                Keep your goals close and make your next move count.
              </p>
            </div>
            <button
              className="dashboard-primary-button"
              onClick={() => navigate("/")}
              type="button"
            >
              Explore CareerPulse <span aria-hidden="true">↗</span>
            </button>
          </section>

          <section className="dashboard-stats" aria-label="Career overview">
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon stat-blue" aria-hidden="true">↗</span>
              <p>Applications tracked</p>
              <strong>0</strong>
              <small>Your application journey starts here</small>
            </article>
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon stat-violet" aria-hidden="true">◷</span>
              <p>Interviews</p>
              <strong>0</strong>
              <small>Every opportunity begins with a step</small>
            </article>
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon stat-green" aria-hidden="true">✦</span>
              <p>Offers</p>
              <strong>0</strong>
              <small>Make progress at your own pace</small>
            </article>
          </section>

          <div className="dashboard-panels">
            <section className="dashboard-panel applications-panel" id="applications">
              <div className="dashboard-panel-heading">
                <div>
                  <p className="dashboard-eyebrow">STAY ORGANIZED</p>
                  <h2>Application pipeline</h2>
                </div>
                <span className="dashboard-count">0 tracked</span>
              </div>

              <div className="dashboard-empty-state">
                <div className="dashboard-empty-art" aria-hidden="true">
                  <span className="empty-art-sun" />
                  <span className="empty-art-line line-one" />
                  <span className="empty-art-line line-two" />
                  <span className="empty-art-line line-three" />
                  <span className="empty-art-base" />
                </div>
                <h3>Your next opportunity starts here</h3>
                <p>
                  Keep your applications in one place and see each step of your
                  career journey at a glance.
                </p>
                <button
                  className="dashboard-text-button"
                  onClick={() => navigate("/")}
                  type="button"
                >
                  Find your next opportunity <span aria-hidden="true">→</span>
                </button>
              </div>
            </section>

            <section className="dashboard-panel guidance-panel" id="career-guidance">
              <div className="guidance-mark" aria-hidden="true">✳</div>
              <p className="dashboard-eyebrow">A LITTLE GUIDANCE</p>
              <h2>Small steps add up.</h2>
              <p className="guidance-description">
                Build momentum with a simple routine that keeps your search
                focused and manageable.
              </p>
              <ol className="guidance-steps">
                <li><span>01</span> Choose one goal for this week</li>
                <li><span>02</span> Set aside time to explore roles</li>
                <li><span>03</span> Celebrate the progress you make</li>
              </ol>
              <button
                className="guidance-link"
                onClick={() => navigate("/")}
                type="button"
              >
                Explore career resources <span aria-hidden="true">↗</span>
              </button>
            </section>
          </div>

          <footer className="dashboard-footer">
            <span>CareerPulse</span>
            <span>Discover opportunities. Build your career.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
