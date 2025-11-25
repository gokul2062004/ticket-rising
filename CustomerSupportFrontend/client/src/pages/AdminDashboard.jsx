// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../auth/AuthContext";
import { List, Users, BarChart3, LogOut } from "lucide-react";
import "../styles/AdminDashboard.css";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [summary, setSummary] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0 });
  const [activeTab, setActiveTab] = useState("summary");

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line
  }, []);

  async function loadAll() {
    setLoading(true);
    setErr("");
    try {
      const [tres, ures] = await Promise.all([api.listTickets(), api.listUsers()]);
      const rawArr = Array.isArray(tres) ? tres : tres?.data || [];
      const normalized = (rawArr || []).map(normalizeTicket);
      setTickets(normalized);
      setUsers(ures || []);
      setAgents((ures || []).filter(u => String(u.role ?? "").toLowerCase().includes("supportagent")));

      const total = normalized.length;
      const open = normalized.filter(t => {
        const s = String(t.status ?? t.Status ?? t.state ?? "");
        return s.toLowerCase().includes("open") || s === "0";
      }).length;
      const inProgress = normalized.filter(t => {
        const s = String(t.status ?? t.Status ?? t.state ?? "");
        return s.toLowerCase().includes("progress") || s === "1";
      }).length;
      const resolved = normalized.filter(t => {
        const s = String(t.status ?? t.Status ?? t.state ?? "");
        return s.toLowerCase().includes("resolved") || s === "2";
      }).length;
      const closed = normalized.filter(t => {
        const s = String(t.status ?? t.Status ?? t.state ?? "");
        return s.toLowerCase().includes("closed") || s === "3";
      }).length;

      setSummary({ total, open, inProgress, resolved, closed });
    } catch (e) {
      setErr(e.payload?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  async function assignTicket(ticketId, agentId) {
    try {
      await api.assignTicket(ticketId, agentId);
      await loadAll();
    } catch (e) {
      alert(e.payload?.message || e.message);
    }
  }

  async function toggleUser(u) {
    try {
      await api.setUserStatus(u.userId, !u.isActive);
      await loadAll();
    } catch (e) {
      alert(e.payload?.message || e.message);
    }
  }

  return (
    <div className="admin-root">
      {/* Left Sidebar */}
      <aside className="admin-sidebar">
        <div className="brand">Admin</div>

        <button
          className={`sidebtn ${activeTab === "summary" ? "active" : ""}`}
          onClick={() => setActiveTab("summary")}
        >
          <BarChart3 size={18} />
          <span>Summary</span>
        </button>

        <button
          className={`sidebtn ${activeTab === "tickets" ? "active" : ""}`}
          onClick={() => setActiveTab("tickets")}
        >
          <List size={18} />
          <span>Tickets</span>
        </button>

        <button
          className={`sidebtn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          <Users size={18} />
          <span>Users</span>
        </button>

        <div className="side-spacer" />

        {/* Keep the logout in the sidebar for quick access; header also has logout button */}
        <button className="sidebtn logout" onClick={logout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main area */}
      <main className="admin-main">
        <div className="content-wrap">
          {/* TOP HEADER BAR */}
          <header className="topbar">
            <div className="topbar-left">
              <h2>Admin Dashboard</h2>
              <div className="topbar-sub">Hello {user?.name ?? "Admin"}</div>
            </div>
            <div className="topbar-right">
              <button className="btn logout-btn" onClick={logout}>Logout</button>
            </div>
          </header>

          {/* App content */}
          <div className="app-content">
            {/* Left column (summary / tickets) */}
            {activeTab !== "users" && (
              <div className="left-box">
                {activeTab === "summary" && (
                  <>
                    <div className="card summary-card">
                      <h3>Ticket Summary</h3>
                      <div className="summary-list">
                        <p><strong>Total Tickets:</strong> {summary.total}</p>
                        <p>Open: {summary.open}</p>
                        <p>In Progress: {summary.inProgress}</p>
                        <p>Resolved: {summary.resolved}</p>
                        <p>Closed: {summary.closed}</p>
                      </div>
                      <div className="actions">
                        <button className="btn" onClick={() => setActiveTab("tickets")}>View Tickets</button>
                        <button className="btn" style={{ marginLeft: 10 }} onClick={() => setActiveTab("users")}>View Users</button>
                      </div>
                    </div>

                    <div className="card">
                      <h3>Recent Tickets</h3>
                      <div className="tickets-list" aria-live="polite">
                        {tickets.slice(0, 6).map(t => (
                          <div key={t.ticketId ?? t.id} className="ticket-item-card">
                            <div className="title">{t.title}</div>
                            <div className="desc">{(t.description || "").slice(0, 140)}</div>
                            <div className="ticket-meta-compact">
                              <div>Priority: {t.priority ?? t.Priority}</div>
                              <div>Status: {t.status ?? t.Status}</div>
                              <div>Assigned: {t._assignedTo ?? "Unassigned"}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "tickets" && (
                  <div className="card">
                    <h3>All Tickets</h3>
                    {loading && <div className="small">Loading...</div>}
                    {!loading && tickets.length === 0 && <div className="small">No tickets.</div>}

                    <div className="tickets-list" aria-live="polite">
                      {tickets.map(t => (
                        <div key={t.ticketId ?? t.id} className="ticket-item-card">
                          <div className="title">{t.title}</div>
                          <div className="desc">{(t.description || "").slice(0, 220)}</div>
                          <div style={{ height: 8 }} />
                          <div className="ticket-meta-compact">
                            <div>Priority: {t.priority ?? t.Priority}</div>
                            <div>Status: {t.status ?? t.Status}</div>
                            <div>Assigned: {t._assignedTo ?? "Unassigned"}</div>
                          </div>
                          <div style={{ marginTop: 8 }}>
                            <label style={{ fontSize: 12, display: "block", marginBottom: 6 }}>Assign to:</label>
                            <select defaultValue="" onChange={e => { if (e.target.value) assignTicket(t.ticketId ?? t.id, e.target.value); e.target.value = ""; }}>
                              <option value="">-- select agent --</option>
                              {agents.map(a => <option key={a.userId} value={a.userId}>{a.name} ({a.email})</option>)}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Right column (users) */}
            {activeTab === "users" && (
              <div className="right-box">
                <div className="card">
                  <h3>Users</h3>
                  <div className="users-table-wrap">
                    <table className="users-table" role="table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Active</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.userId}>
                            <td>{u.name}</td>
                            <td>{u.email}</td>
                            <td>{u.role}</td>
                            <td>{u.isActive ? "Yes" : "No"}</td>
                            <td><button className="deactivate-btn" onClick={() => toggleUser(u)}>{u.isActive ? "Deactivate" : "Activate"}</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          {err && <div className="error" role="alert">{err}</div>}
        </div>
      </main>
    </div>
  );
}

// helper
function normalizeTicket(t) {
  const createdBy = t.createdBy ?? t.createdById ?? (t.creator && (t.creator.userId ?? t.creator.id)) ?? t.created_by ?? "";
  const assignedTo = t.assignedTo ?? t.assignedToId ?? (t.assignee && (t.assignee.userId ?? t.assignee.id)) ?? t.assigned_to ?? "";
  const statusVal = t.status ?? t.Status ?? t.state ?? "";
  return { ...t, _createdBy: createdBy, _assignedTo: assignedTo, status: String(statusVal) };
}
