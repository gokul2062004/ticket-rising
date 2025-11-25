import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "../styles/register.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Customer");
  const [err, setErr] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      const u = await register({ name, email, password, role });
      if (u.role === "Admin") navigate("/admin/dashboard");
      else if (u.role === "SupportAgent") navigate("/agent/dashboard");
      else navigate("/customer/dashboard");
    } catch (e) {
      setErr(e.payload?.message || e.message || "Register failed");
    }
  }

  function handleBack() {
    if (window.history.length > 1) navigate(-1);
    else navigate("/login");
  }

  return (
    <div className="register-page">
      <div className="register-card" tabIndex={-1}>
        <form
          className="register-form"
          onSubmit={handleSubmit}
          autoComplete="off"
        >
          <h2 className="form-title">Create Your Account</h2>

          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              autoComplete="name"
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="off"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </label>

          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="Customer">Customer</option>
              <option value="SupportAgent">SupportAgent</option>
            </select>
          </label>

          {err && <div className="form-error">{err}</div>}

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Register
            </button>
            <button
              type="button"
              className="btn-ghost btn-back-inside"
              onClick={handleBack}
            >
              ← Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
