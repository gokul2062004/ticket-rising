import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Sidebar from "../components/Sidebar";
import "../styles/landing.css";

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="landing-root">
      <Sidebar />
      <main className="landing-main animated-bg">
        <div className="landing-content">
          <div className="hero-left">
            <div className="brand">
              <div className="brand-badge">CS</div>
              <div className="brand-text">
                <h1 className="brand-title">SupportFlow</h1>
                <p className="brand-sub">Simple. Fast. Reliable customer support.</p>
              </div>
            </div>

            <p className="hero-desc">
              {user
                ? `Welcome back, ${user.name}! Manage tickets easily and keep your customers happy.`
                : "Welcome to SupportFlow — a lightweight ticketing platform built for speed and simplicity."}
            </p>

            <div className="hero-buttons">
              <button className="btn primary" onClick={() => navigate("/tickets")}>View Tickets</button>
              <button className="btn" onClick={() => navigate(user ? "/tickets/new" : "/login")}>
                {user ? "Create Ticket" : "Login to Create"}
              </button>
              {!user && <button className="btn ghost" onClick={() => navigate("/register")}>Register</button>}
            </div>
          </div>

          <div className="hero-right">
            <div className="glow-circle"></div>
            <div className="animated-shapes">
              <div className="shape s1"></div>
              <div className="shape s2"></div>
              <div className="shape s3"></div>
            </div>
          </div>
        </div>

        <footer className="landing-footer">
          <div>© {new Date().getFullYear()} SupportFlow</div>
          <div>
            <button className="btn tiny" onClick={() => navigate("/about")}>About</button>
            <button className="btn tiny" onClick={() => navigate("/help")}>Help</button>
          </div>
        </footer>
      </main>
    </div>
  );
}
