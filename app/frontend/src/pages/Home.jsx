import { Link } from "react-router-dom";
import "./Home.css";

const applications = [
  {
    company: "Northstar",
    role: "Product Designer",
    status: "Interview Scheduled",
    tone: "violet",
  },
  { company: "Fieldwork", role: "UX Researcher", status: "Under Review", tone: "blue" },
  { company: "Goodside", role: "Visual Designer", status: "Applied", tone: "orange" },
];

function BrandMark() {
  return (
    <span className="cp-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M4 17h6l3.2-8 5.2 15 3.2-8H28" />
      </svg>
    </span>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function Home() {
  return (
    <div className="cp-home">
      <header className="cp-header">
        <Link className="cp-brand" to="/" aria-label="CareerPulse home">
          <BrandMark />
          <span>Career<span className="cp-brand-accent">Pulse</span></span>
        </Link>

        <nav className="cp-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </nav>

        <div className="cp-header-actions">
          <Link className="cp-login-link" to="/login">Log in</Link>
          <Link className="cp-button cp-button-small" to="/register">
            Get started <ArrowIcon />
          </Link>
        </div>
      </header>

      <main>
        <section className="cp-hero" id="home">
          <div className="cp-hero-copy">
            <div className="cp-eyebrow">
              <span className="cp-eyebrow-dot" />
              A clearer path to your next role
            </div>
            <h1>
              Your next move
              <br />
              starts <span>right here.</span>
            </h1>
            <p className="cp-hero-description">
              Keep your job search moving forward. Bring every application,
              follow-up, and career goal together in one calm, clear space.
            </p>
            <div className="cp-hero-actions">
              <Link className="cp-button" to="/register">
                Start your journey <ArrowIcon />
              </Link>
              <a className="cp-text-link" href="#how-it-works">
                See how it works
              </a>
            </div>
            <div className="cp-hero-note">
              <span className="cp-note-check" aria-hidden="true">✓</span>
              Free to get started <span className="cp-note-divider">·</span> Built for your next chapter
            </div>
          </div>

          <div className="cp-hero-visual" aria-label="Preview of the CareerPulse application tracker">
            <div className="cp-orbit cp-orbit-one" />
            <div className="cp-orbit cp-orbit-two" />
            <div className="cp-dashboard">
              <div className="cp-dashboard-top">
                <div>
                  <p className="cp-dashboard-kicker">YOUR JOB SEARCH</p>
                  <h2>Moving forward<span>.</span></h2>
                </div>
                <div className="cp-avatar" aria-hidden="true">CP</div>
              </div>

              <div className="cp-stats">
                <div className="cp-stat-card">
                  <span className="cp-stat-label">Applications</span>
                  <strong>12</strong>
                  <span className="cp-stat-foot"><i className="cp-status-dot cp-dot-blue" /> This month</span>
                </div>
                <div className="cp-stat-card cp-stat-highlight">
                  <span className="cp-stat-label">Interviews</span>
                  <strong>03</strong>
                  <span className="cp-stat-foot"><i className="cp-status-dot cp-dot-violet" /> Keep it up</span>
                </div>
              </div>

              <div className="cp-applications">
                <div className="cp-applications-heading">
                  <strong>Recent applications</strong>
                  <span>View all <ArrowIcon /></span>
                </div>
                {applications.map((application) => (
                  <div className="cp-application-row" key={application.company}>
                    <div className={`cp-company-icon cp-company-${application.tone}`} aria-hidden="true">
                      {application.company.charAt(0)}
                    </div>
                    <div className="cp-company-details">
                      <strong>{application.company}</strong>
                      <span>{application.role}</span>
                    </div>
                    <span className={`cp-application-status cp-status-${application.tone}`}>
                      {application.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cp-floating-card">
              <span className="cp-floating-icon" aria-hidden="true">↗</span>
              <div><strong>One step at a time</strong><span>Your progress, all in one place</span></div>
            </div>
            <div className="cp-sparkle cp-sparkle-one" aria-hidden="true">✳</div>
            <div className="cp-sparkle cp-sparkle-two" aria-hidden="true">✦</div>
          </div>
        </section>

        <section className="cp-feature-section" id="features">
          <div className="cp-section-heading">
            <p className="cp-section-label">A LITTLE MORE CLARITY</p>
            <h2>Everything in sync.<br /><span>Nothing slipping through.</span></h2>
            <p>Your career search has a lot of moving parts. CareerPulse helps you keep them together.</p>
          </div>
          <div className="cp-feature-grid">
            <article className="cp-feature-card cp-feature-card-lavender">
              <span className="cp-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4m8-4v4M4 10h16m-11 4h3m-3 3h7" /></svg>
              </span>
              <h3>Applications, organized</h3>
              <p>Save the role, company, and next step. See your whole search at a glance.</p>
              <span className="cp-card-number">01</span>
            </article>
            <article className="cp-feature-card cp-feature-card-peach">
              <span className="cp-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="M4 17.5 9 12l3.5 3.5L20 7" /><path d="M14 7h6v6" /></svg>
              </span>
              <h3>Progress you can feel</h3>
              <p>Track every status change and celebrate each small step toward your goal.</p>
              <span className="cp-card-number">02</span>
            </article>
            <article className="cp-feature-card cp-feature-card-mint">
              <span className="cp-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0M19 5v4m-2-2h4" /></svg>
              </span>
              <h3>Your career, your way</h3>
              <p>Keep your skills, experience, and goals together in a profile that grows with you.</p>
              <span className="cp-card-number">03</span>
            </article>
          </div>
        </section>

        <section className="cp-how-section" id="how-it-works">
          <div className="cp-how-intro">
            <p className="cp-section-label">MAKE YOUR NEXT MOVE</p>
            <h2>A job search that feels a little more <span>you.</span></h2>
            <p>Less keeping track in your head. More energy for the opportunities ahead.</p>
            <Link className="cp-button cp-button-dark" to="/register">
              Create your free account <ArrowIcon />
            </Link>
          </div>
          <div className="cp-steps">
            <article className="cp-step">
              <span className="cp-step-number">01</span>
              <div><h3>Set up your space</h3><p>Add your profile and tell CareerPulse what you’re working toward.</p></div>
            </article>
            <article className="cp-step">
              <span className="cp-step-number">02</span>
              <div><h3>Bring your search together</h3><p>Save opportunities and keep application details easy to find.</p></div>
            </article>
            <article className="cp-step">
              <span className="cp-step-number">03</span>
              <div><h3>Keep your momentum</h3><p>Update your progress and know what deserves your attention next.</p></div>
            </article>
          </div>
        </section>

        <section className="cp-cta-section" id="about">
          <div className="cp-cta-decoration cp-cta-decoration-one" />
          <div className="cp-cta-decoration cp-cta-decoration-two" />
          <p className="cp-section-label">YOUR NEXT CHAPTER IS YOURS</p>
          <h2>Make room for what’s next.</h2>
          <p>Start with one application. Build a little momentum. See where it takes you.</p>
          <Link className="cp-button cp-button-light" to="/register">
            Get started with CareerPulse <ArrowIcon />
          </Link>
        </section>
      </main>

      <footer className="cp-footer">
        <Link className="cp-brand" to="/">
          <BrandMark />
          <span>Career<span className="cp-brand-accent">Pulse</span></span>
        </Link>
        <p>Discover opportunities. Track progress. Build your career.</p>
        <span className="cp-copyright">© 2026 CareerPulse</span>
      </footer>
    </div>
  );
}

export default Home;
