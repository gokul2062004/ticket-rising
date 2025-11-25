import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "../styles/login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      const u = await login(email, password);
      if (u.role === "Admin") navigate("/admin/dashboard");
      else if (u.role === "SupportAgent") navigate("/agent/dashboard");
      else navigate("/customer/dashboard");
    } catch (e) {
      setErr(e.payload?.message || e.message || "Login failed");
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Left hero panel */}
        <aside className="hero">
          <div className="hero-inner">
            <h1>Welcome to website</h1>
            <p className="hero-lead">
             Welcome to SupportFlow, your all-in-one platform for seamless customer support. Log in with your registered email and password to access your dashboard.
Admins can manage users and monitor performance, Support Agents can view and resolve customer tickets, and Customers can create new requests or track their ticket status.
If you’re new here, click Register to get started and experience smarter support management.
            </p>
          </div>
          {/* decorative band at bottom (pure CSS) */}
          <div className="hero-decor" />
        </aside>

        {/* Right form panel */}
        <main className="right-panel">
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <h3 className="form-title">User Login</h3>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                >
                  Back
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 12 }}>
                <label>Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  autoComplete="username"
                />
              </div>

              <div style={{ marginBottom: 8 }}>
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password"
                  autoComplete="current-password"
                />
              </div>

              {err && <div className="form-error">{err}</div>}

              <div className="actions" style={{ marginTop: 12 }}>
                <button type="submit" className="btn primary">Login</button>

                <Link to="/register" className="btn ghost" style={{ alignSelf: "center", textDecoration: "none" }}>
                  Register
                </Link>
              </div>

              <div className="auth-footer">
                <small>Forgot password? <Link to="/forgot">Reset</Link></small>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
