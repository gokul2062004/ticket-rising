// client/src/api/api.js
const BASE = import.meta.env.VITE_API_BASE || "http://localhost:5220"; // adjust if your backend runs on different port

function getToken() {
  return localStorage.getItem("jwt");
}

async function request(path, { method = "GET", body = null, headers = {}, params = {} } = {}) {
  // build query string
  const keys = Object.keys(params || {}).filter(k => params[k] !== undefined && params[k] !== null);
  const qs = keys.length ? "?" + keys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join("&") : "";

  const url = `${BASE}${path}${qs}`;

  const opts = {
    method,
    headers: {
      ...headers,
      "Accept": "application/json"
    },
  };

  // add JSON body if provided
  if (body != null && !(body instanceof FormData)) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  } else if (body instanceof FormData) {
    // let browser set multipart boundary
    opts.body = body;
  }

  // add Authorization if token present
  const token = getToken();
  if (token) opts.headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, opts);

  // Try to read response text (could be JSON or plain)
  let text = null;
  try { text = await res.text(); } catch (e) { text = null; }

  // If it's JSON, parse
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }

  if (!res.ok) {
    // Attach common fields so frontend can show useful message
    const err = new Error(data?.message || data || res.statusText || "Request failed");
    err.status = res.status;
    err.payload = data;
    err.raw = { url, method, params, body, status: res.status, responseText: text };
    throw err;
  }

  // Return parsed data when possible, otherwise return raw text or empty
  return data ?? text ?? null;
}

// --- API functions used by the frontend ---

export default {
  // Auth
  async login(email, password) {
    return await request("/api/Auth/login", { method: "POST", body: { email, password } });
  },
  async register(payload) {
    return await request("/api/Auth/register", { method: "POST", body: payload });
  },
  async getMe() {
    return await request("/api/Auth/me", { method: "GET" });
  },

  // Tickets
  async listTickets() {
    return await request("/api/Tickets", { method: "GET" });
  },
  async getTicket(id) {
    return await request(`/api/Tickets/${id}`, { method: "GET" });
  },
  async createTicket(payload) {
    return await request("/api/Tickets", { method: "POST", body: payload });
  },
  // update status: many backends expect PUT /api/Tickets/{id}/status?newStatus=...
  async updateStatus(id, newStatus) {
    if (!id) throw new Error("updateStatus: missing ticket id");
    return await request(`/api/Tickets/${id}/status`, { method: "PUT", params: { newStatus } });
  },
  // assign to agent (admin) - using query param agentId (adjust if your backend wants different param name)
  async assignTicket(id, agentId) {
    if (!id) throw new Error("assignTicket: missing ticket id");
    if (!agentId) throw new Error("assignTicket: missing agent id");
    return await request(`/api/Tickets/${id}/assign`, { method: "PUT", params: { agentId } });
  },

  // Comments
  async addComment(payload) {
    // payload: { ticketId: number, message: string }
    return await request("/api/Comments", { method: "POST", body: payload });
  },
  async getCommentsForTicket(ticketId) {
    return await request(`/api/Comments/${ticketId}`, { method: "GET" });
  },

  // Users (admin)
  async listUsers() {
    return await request("/api/Users", { method: "GET" });
  },
  // toggle user active state (example: PUT /api/Users/{id}/status?isActive=false)
  async setUserStatus(userId, isActive) {
    return await request(`/api/Users/${userId}/status`, { method: "PUT", params: { isActive } });
  }
};
