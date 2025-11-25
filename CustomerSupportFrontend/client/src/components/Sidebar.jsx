// src/components/Sidebar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "../styles/sidebar.css"; // make sure this file exists (snippet below)

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // When logged out: show Login / Register
  if (!user) {
    return (
      <aside className="sf-sidebar">
        <div className="sf-brand">
          <div className="sf-logo">CS</div>
          <div className="sf-title">SupportFlow</div>
        </div>

        <nav className="sf-nav">
          <button className="sf-nav-item" onClick={() => navigate("/login")}>Login</button>
          <button className="sf-nav-item" onClick={() => navigate("/register")}>Register</button>
        </nav>

        <div className="sf-footer">
          <small>Not logged in</small>
        </div>
      </aside>
    );
  }

  // When logged in: show dashboard links + logout
  return (
    <aside className="sf-sidebar">
      <div className="sf-brand">
        <div className="sf-logo">CS</div>
        <div className="sf-title">SupportFlow</div>
      </div>

      <nav className="sf-nav">
        <button className="sf-nav-item" onClick={() => navigate("/")}>Dashboard</button>
        <button className="sf-nav-item" onClick={() => navigate("/tickets")}>My Tickets</button>
        <button className="sf-nav-item" onClick={() => navigate("/tickets?filter=unassigned")}>Unassigned</button>
        <button className="sf-nav-item" onClick={() => navigate("/customers")}>Customers</button>
      </nav>

      <div className="sf-footer">
        <div className="sf-user">
          <div className="sf-avatar">{(user?.name?.[0] ?? "U").toUpperCase()}</div>
          <div className="sf-user-info">
            <div className="sf-user-name">{user?.name}</div>
            <div className="sf-user-role">{user?.role}</div>
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          <button className="btn" onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </div>
    </aside>
  );
}
