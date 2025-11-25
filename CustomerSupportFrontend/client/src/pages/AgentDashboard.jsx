import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../auth/AuthContext";
import { Link } from "react-router-dom";
import "../styles/agentDashboard.css";

export default function AgentDashboard() {
  const { user, logout } = useAuth();
  const [ticketsAssigned, setTicketsAssigned] = useState([]);
  const [ticketsUnassigned, setTicketsUnassigned] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [updatingIds, setUpdatingIds] = useState(new Set());

  useEffect(() => {
    if (!user) return;
    loadAllTickets();
  }, [user]);

  useEffect(() => {
    const glow = document.getElementById("navGlow");
    const move = (e) => {
      if (!glow) return;
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY / 4}px`;
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  async function loadAllTickets() {
    setLoading(true);
    setErr("");
    try {
      const res = await api.listTickets();
      let arr = [];
      if (Array.isArray(res)) arr = res;
      else if (res?.data) arr = res.data;
      else if (res?.tickets) arr = res.tickets;
      else if (res?.items) arr = res.items;
      else if (res?.result) arr = res.result;

      const normalized = (arr || []).map(normalizeTicket);
      const assigned = normalized.filter(
        (t) =>
          t._assignedTo != null &&
          String(t._assignedTo) !== "" &&
          String(t._assignedTo) === String(user?.id)
      );
      const unassigned = normalized.filter(
        (t) => !t._assignedTo || String(t._assignedTo) === "" || String(t._assignedTo) === "0"
      );

      setTicketsAssigned(assigned);
      setTicketsUnassigned(unassigned);
    } catch (e) {
      setErr(e.payload?.message || e.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }

  function isUpdating(ticket) {
    const id = String(ticket.ticketId ?? ticket.id ?? ticket.ticket_id ?? "");
    return id && updatingIds.has(id);
  }

  function addUpdating(ticket) {
    const id = String(ticket.ticketId ?? ticket.id ?? ticket.ticket_id ?? "");
    setUpdatingIds((prev) => {
      const copy = new Set(prev);
      copy.add(id);
      return copy;
    });
  }

  function removeUpdating(ticket) {
    const id = String(ticket.ticketId ?? ticket.id ?? ticket.ticket_id ?? "");
    setUpdatingIds((prev) => {
      const copy = new Set(prev);
      copy.delete(id);
      return copy;
    });
  }

  function normalizeStatus(s) {
    if (s == null) return "";
    return String(s).trim().toLowerCase();
  }

  async function safeAssign(ticket) {
    const rawId = ticket.ticketId ?? ticket.id ?? ticket.ticket_id;
    const ticketId = rawId != null ? Number(rawId) : NaN;
    const agentId = user?.id != null ? Number(user.id) : NaN;

    if (!ticketId || Number.isNaN(ticketId)) return alert("Invalid ticket ID");
    if (!agentId || Number.isNaN(agentId)) return alert("Invalid agent ID");
    if (isUpdating(ticket)) return;

    addUpdating(ticket);
    try {
      await api.assignTicket(ticketId, agentId);
      await loadAllTickets();
    } catch (err) {
      alert("Assign failed: " + (err?.message || "Internal error"));
    } finally {
      removeUpdating(ticket);
    }
  }

  async function safeChangeStatus(ticket, newStatus) {
    const rawId = ticket.ticketId ?? ticket.id ?? ticket.ticket_id;
    const ticketId = rawId != null ? Number(rawId) : NaN;
    if (!ticketId || Number.isNaN(ticketId)) return alert("Invalid ticket ID");

    if (isUpdating(ticket)) return;
    addUpdating(ticket);

    try {
      await api.updateStatus(ticketId, newStatus);
      await loadAllTickets();
    } catch (err) {
      alert("Status update failed: " + (err?.message || "Unknown error"));
    } finally {
      removeUpdating(ticket);
    }
  }

  return (
    <>
      {/* ===== NAVBAR ===== */}
      <nav className="navbar">
        <div className="nav-left">
          <span className="nav-brand">Agent Dashboard</span>
        </div>
        <div className="nav-right">
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
        <div className="nav-glow" id="navGlow"></div>
      </nav>

      {/* ===== MAIN CONTENT ===== */}
      <div className="app-container">
        <div className="header">
          <h2>Welcome {user?.name ?? "Agent"}</h2>
          <div className="small">Manage your assigned and unassigned tickets below.</div>
        </div>

        <div className="card">
          <h3>Your Assigned Tickets</h3>
          {loading && <div className="small">Loading...</div>}
          {!loading && ticketsAssigned.length === 0 && <div className="small">No tickets assigned.</div>}
          {ticketsAssigned.map((t) => (
            <div key={t.ticketId ?? t.id} className="ticket">
              <div className="ticket-header">
                <div>
                  <Link to={`/tickets/${t.ticketId ?? t.id}`}>
                    <strong>{t.title}</strong>
                  </Link>
                  <div className="small">{(t.description || "").slice(0, 120)}</div>
                </div>
                <div className="ticket-meta">
                  <span className={`status-tag status-${normalizeStatus(t.status)}`}>{t.status}</span>
                  <div className="small">Priority: {t.priority}</div>
                </div>
              </div>

              <div className="ticket-actions">
                <button
                  className="btn"
                  disabled={isUpdating(t) || normalizeStatus(t.status) === "inprogress"}
                  onClick={() => safeChangeStatus(t, "InProgress")}
                >
                  InProgress
                </button>
                <button
                  className="btn"
                  disabled={isUpdating(t) || normalizeStatus(t.status) === "resolved"}
                  onClick={() => safeChangeStatus(t, "Resolved")}
                >
                  Resolved
                </button>
                <button
                  className="btn"
                  disabled={isUpdating(t) || normalizeStatus(t.status) === "closed"}
                  onClick={() => safeChangeStatus(t, "Closed")}
                >
                  Closed
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Unassigned Tickets</h3>
          {loading && <div className="small">Loading...</div>}
          {!loading && ticketsUnassigned.length === 0 && <div className="small">No unassigned tickets.</div>}
          {ticketsUnassigned.map((t) => (
            <div key={t.ticketId ?? t.id} className="ticket">
              <div className="ticket-header">
                <div>
                  <Link to={`/tickets/${t.ticketId ?? t.id}`}>
                    <strong>{t.title}</strong>
                  </Link>
                  <div className="small">{(t.description || "").slice(0, 120)}</div>
                </div>
                <div className="ticket-meta">
                  <span className={`status-tag status-${normalizeStatus(t.status)}`}>{t.status}</span>
                  <div className="small">Priority: {t.priority}</div>
                </div>
              </div>

              <div className="ticket-actions">
                <button
                  className="btn"
                  disabled={isUpdating(t)}
                  onClick={() => safeAssign(t)}
                >
                  Claim
                </button>
                <button
                  className="btn"
                  disabled={isUpdating(t) || normalizeStatus(t.status) === "inprogress"}
                  onClick={() => safeChangeStatus(t, "InProgress")}
                >
                  Set InProgress
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20, textAlign: "center" }}>
          <button className="btn" onClick={loadAllTickets}>Refresh</button>
          {err && <div style={{ color: "red", marginTop: 8 }}>{err}</div>}
        </div>
      </div>
    </>
  );
}

function normalizeTicket(t) {
  const ticketId = t.ticketId ?? t.id ?? t.ticket_id ?? t.TicketId ?? t.Id;
  let createdBy =
    t.createdBy ?? t.createdById ?? t.created_by ?? (t.creator && (t.creator.userId ?? t.creator.id));
  let assignedTo =
    t.assignedTo ?? t.assignedToId ?? t.assigned_to ?? (t.assignee && (t.assignee.userId ?? t.assignee.id));
  const priority = t.priority ?? t.Priority ?? "Low";
  const status = t.status ?? t.Status ?? "Open";
  const title = t.title ?? t.Title ?? "";
  const description = t.description ?? t.Description ?? "";
  return { ...t, ticketId, _createdBy: createdBy, _assignedTo: assignedTo, priority, status, title, description };
}
