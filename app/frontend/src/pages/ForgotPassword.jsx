import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setResetToken("");
    try {
      const data = await forgotPassword(email);
      setMessage(data.message);
      if (data.resetToken) setResetToken(data.resetToken);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Reset your password</h1>
        <p>Enter the email address for your account.</p>
        {error && <div className="error-message" role="alert">{error}</div>}
        {message && <div className="profile-success">{message}</div>}
        {resetToken && (
          <div className="profile-success">
            Development reset token: <code>{resetToken}</code>
          </div>
        )}
        <form onSubmit={submit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Request reset"}
          </button>
        </form>
        <p className="auth-switch">
          <Link to="/login">Back to login</Link>
        </p>
      </section>
    </main>
  );
}

export default ForgotPassword;
