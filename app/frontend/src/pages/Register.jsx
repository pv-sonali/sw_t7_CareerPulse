
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";

const getUnmetPasswordRequirements = (password) => {
  const unmetRequirements = [];

  if (password.length < 8) {
    unmetRequirements.push("At least 8 characters");
  }
  if (!/\p{L}/u.test(password)) {
    unmetRequirements.push("At least one letter");
  }
  if (!/\p{N}/u.test(password)) {
    unmetRequirements.push("At least one number");
  }
  if (!/[^\p{L}\p{N}\s]/u.test(password)) {
    unmetRequirements.push("At least one symbol (not a space)");
  }

  return unmetRequirements;
};

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const unmetPasswordRequirements = getUnmetPasswordRequirements(
    formData.password
  );

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (getUnmetPasswordRequirements(formData.password).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const data = await registerUser(formData);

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
    <main className="auth-page">
      <section className="auth-card">
        <h1>Create your CareerPulse account</h1>
        <p>Start managing your career journey.</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter a strong password"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            autoComplete="new-password"
            aria-describedby={
              formData.password && unmetPasswordRequirements.length > 0
                ? "password-requirements"
                : undefined
            }
            required
          />
          {formData.password && unmetPasswordRequirements.length > 0 && (
            <ul
              id="password-requirements"
              className="password-requirements"
              aria-live="polite"
            >
              {unmetPasswordRequirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
