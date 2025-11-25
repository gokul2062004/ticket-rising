// AnimatedHero.jsx
import React from "react";
import "../styles/landing.css";

export default function AnimatedHero() {
  // a few floating circles + subtle rotating ring
  return (
    <div className="animated-hero" aria-hidden>
      <div className="ring" />
      <div className="float f1" />
      <div className="float f2" />
      <div className="float f3" />
      <div className="float f4" />
    </div>
  );
}
