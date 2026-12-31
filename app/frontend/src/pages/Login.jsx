
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      const data = await loginUser(formData);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page login-page">
      <div className="login-shell">
        <section className="login-story" aria-label="CareerPulse overview">
          <Link className="login-brand" to="/" aria-label="CareerPulse home">
            <span className="login-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M4 17h6l3.2-8 5.2 15 3.2-8H28" />
              </svg>
            </span>
            <span>Career<span>Pulse</span></span>
          </Link>

          <div className="login-story-copy">
            <p className="login-overline"><span /> YOUR NEXT CHAPTER, IN FOCUS</p>
            <h2>Make your next move<br /><span>with confidence.</span></h2>
            <p className="login-story-description">
              Keep every application, follow-up, and goal together—so you can
              spend less time tracking and more time moving forward.
            </p>
          </div>

          <div className="login-preview" aria-label="A preview of your job search dashboard">
            <div className="login-preview-heading">
              <div>
                <span>YOUR JOB SEARCH</span>
                <strong>Steady progress</strong>
              </div>
              <span className="login-preview-badge">This week</span>
            </div>
            <div className="login-progress-track" aria-hidden="true">
              <span />
            </div>
            <div className="login-preview-footer">
              <span><i className="login-dot login-dot-blue" /> Applications</span>
              <strong>One step at a time</strong>
            </div>
          </div>
          <p className="login-story-note">A little clarity goes a long way.</p>
        </section>

        <section className="auth-card login-card" aria-labelledby="login-title">
          <span className="login-card-kicker">YOUR CAREERPULSE SPACE</span>
          <h1 id="login-title">Welcome back</h1>
          <p className="login-subtitle">Pick up right where you left off.</p>

          {error && <div className="error-message" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Log in to your account"}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <div className="login-footer">
            <p>New to CareerPulse? <Link to="/register">Create an account</Link></p>
            <Link className="login-forgot" to="/forgot-password">Forgot password?</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
