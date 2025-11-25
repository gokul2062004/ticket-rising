// client/src/auth/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";

const AuthContext = createContext();

function safeParseJwt(token) {
  try {
    const payload = token.split(".")[1];
    // atob may throw for URL-safe base64 — replace URL-safe chars
    const b64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(b64);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

function findClaim(claims, possibleKeys = []) {
  if (!claims) return undefined;
  for (const k of possibleKeys) {
    if (Object.prototype.hasOwnProperty.call(claims, k)) return claims[k];
  }
  // suffix match for namespaced claim keys
  const lowerKeys = Object.keys(claims);
  for (const k of lowerKeys) {
    const kl = k.toLowerCase();
    for (const pk of possibleKeys) {
      if (kl.endsWith(pk.toLowerCase())) return claims[k];
    }
  }
  return undefined;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  function buildUserFromToken(token) {
    const claims = safeParseJwt(token) || {};
    const idRaw = findClaim(claims, ["nameid", "sub", "userid", "id", "nameidentifier"]);
    const roleRaw = findClaim(claims, ["role", "roles", "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]);
    const nameRaw = findClaim(claims, ["name", "unique_name", "given_name"]);
    const emailRaw = findClaim(claims, ["email", "emailaddress"]);

    const id = idRaw != null ? (typeof idRaw === "string" && /^\d+$/.test(idRaw) ? parseInt(idRaw, 10) : idRaw) : null;
    const role = Array.isArray(roleRaw) ? roleRaw[0] : roleRaw;
    return { id, name: nameRaw ?? "", email: emailRaw ?? "", role: role ?? "Customer" };
  }

  function loadFromStorage() {
    const token = localStorage.getItem("jwt");
    if (!token) { setUser(null); return; }
    const u = buildUserFromToken(token);
    setUser(u);
  }

  useEffect(() => {
    loadFromStorage();
    // eslint-disable-next-line
  }, []);

  // helper: extract token from various server shapes
  function extractTokenFromResponse(res) {
    if (!res) return null;
    if (typeof res === "string") return res; // sometimes backend returns token string
    if (res.token) return res.token;
    if (res.accessToken) return res.accessToken;
    if (res.data && (res.data.token || res.data.accessToken)) return res.data.token ?? res.data.accessToken;
    if (res.result && (res.result.token || res.result.accessToken)) return res.result.token ?? res.result.accessToken;
    // fallback: maybe res has 'token' nested deeper
    const keys = ["token", "accessToken", "access_token"];
    function search(obj) {
      if (!obj || typeof obj !== "object") return null;
      for (const k of keys) if (obj[k]) return obj[k];
      for (const k of Object.keys(obj)) {
        if (typeof obj[k] === "object") {
          const found = search(obj[k]);
          if (found) return found;
        }
      }
      return null;
    }
    return search(res);
  }

  async function login(email, password) {
    const res = await api.login(email, password);
    const token = extractTokenFromResponse(res);
    if (!token) throw new Error("No token in login response");
    localStorage.setItem("jwt", token);
    const u = buildUserFromToken(token);
    setUser(u);
    return u;
  }

  async function register(payload) {
    const res = await api.register(payload);
    const token = extractTokenFromResponse(res);
    if (!token) throw new Error("No token in register response");
    localStorage.setItem("jwt", token);
    const u = buildUserFromToken(token);
    setUser(u);
    return u;
  }

  function logout() {
    localStorage.removeItem("jwt");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
