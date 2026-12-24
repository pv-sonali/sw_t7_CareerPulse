import { Link } from "react-router-dom";
import "./Home.css";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">
      <header className="navbar">
        <h2 className="logo">CareerPulse</h2>

        <nav>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/profile">My Profile</Link>
        </nav>

        <button
          className="login-btn"
          onClick={() => navigate("/register")}
          type="button"
        >
          Get Started
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="tagline">YOUR CAREER JOURNEY STARTS HERE</p>

            <h1>
              Build Your Future.
              <span> Find Your Career Path.</span>
            </h1>

            <p>
              Discover opportunities, improve your skills,
              and take the next step towards your dream career.
            </p>

            <button className="primary-btn">Explore Opportunities</button>
          </div>
        </section>

        <section className="features" id="features">
          <h2>What We Offer</h2>

          <div className="feature-list">
            <article className="feature-card">
              <h3>Career Guidance</h3>
              <p>Discover career paths aligned with your interests.</p>
            </article>

            <article className="feature-card">
              <h3>Skill Development</h3>
              <p>Identify skills to improve your career readiness.</p>
            </article>

            <article className="feature-card">
              <h3>Opportunities</h3>
              <p>Explore internships and job opportunities.</p>
            </article>
          </div>
        </section>
      </main>

      <footer>
        <p>© 2026 CareerPulse. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;