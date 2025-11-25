// src/components/Header.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

/**
 * Simple header with optional back button and right-side element.
 * Props:
 *  - title: string
 *  - showBack: boolean
 *  - backFallback: string (fallback route if no history)
 *  - right: React node (e.g. logout button)
 */
export default function Header({ title, showBack = false, backFallback = "/", right = null }) {
  const nav = useNavigate();

  function handleBack() {
    try {
      if (window.history.length > 1) nav(-1);
      else nav(backFallback);
    } catch {
      nav(backFallback);
    }
  }

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "12px 20px",
      background: "#2b2d2e",
      borderBottom: "1px solid #1f1f1f",
      marginBottom: 12
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {showBack && (
          <button onClick={handleBack} style={{
            padding: "6px 10px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            background: "#575859",
            color: "#fff"
          }}>
            ← Back
          </button>
        )}
        {title && <div style={{ fontSize: 18, fontWeight: 600 }}>{title}</div>}
      </div>
      <div>{right}</div>
    </div>
  );
}
