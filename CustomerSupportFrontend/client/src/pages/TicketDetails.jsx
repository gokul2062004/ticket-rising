// client/src/pages/AgentTicketDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../auth/AuthContext";
import "../styles/ticketDetails.css";

export default function AgentTicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // agent logged in
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [unassignedList, setUnassignedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    loadTicket();
    // eslint-disable-next-line
  }, [id]);

  async function loadTicket() {
    setLoading(true);
    setErr("");
    try {
      const traw = await api.getTicket(Number(id));
      const t = traw && traw.data ? traw.data : traw;
      setTicket(t);

      // --- Comments: check nested or fetch from endpoint ---
      let allComments = [];
      if (t && (t.comments || t.Comments || (t.commentsCount && t.commentsCount > 0))) {
        allComments = t.comments ?? t.Comments ?? [];
      } else {
        try {
          const c = await api.getCommentsForTicket(Number(id));
          const list = c && c.data ? c.data : c;
          allComments = list || [];
        } catch (e) {
          console.warn("Comments fetch failed", e);
          allComments = [];
        }
      }

      // --- Filter only customer comments ---
      const filtered = (allComments || []).filter(c => {
        const role = (c.userRole ?? c.role ?? c.authorRole ?? c.user?.role ?? "")
          .toLowerCase()
          .trim();
        const sameUser = user && c.userId && String(c.userId) === String(user.id);
        // Hide comments made by agents or this current user
        return !role.includes("agent") && !role.includes("support") && !sameUser;
      });

      setComments(filtered);

      // --- If ticket is unassigned, fetch a few unassigned ones ---
      const assignedTo =
        t && (t.assignedTo ?? t._assignedTo ?? t.AssignedTo ?? t.AssignedToId ?? null);
      if (!assignedTo) {
        try {
          const allRaw = await api.listTickets();
          const all = allRaw && allRaw.data ? allRaw.data : allRaw;
          const unassigned = (Array.isArray(all) ? all : [])
            .filter(tt => {
              const at =
                tt.assignedTo ??
                tt._assignedTo ??
                tt.AssignedTo ??
                tt.AssignedToId ??
                tt.AssignedToId;
              return !at || at === 0 || at === null || at === "";
            })
            .slice(0, 6);
          setUnassignedList(unassigned);
        } catch (e) {
          console.warn("Could not fetch unassigned list", e);
          setUnassignedList([]);
        }
      } else {
        setUnassignedList([]);
      }
    } catch (e) {
      console.error("AgentTicketDetails load error", e);
      setErr(e?.payload?.message || e?.message || "Failed to load ticket");
      setTicket(null);
      setComments([]);
      setUnassignedList([]);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(d) {
    try {
      return new Date(d).toLocaleString();
    } catch {
      return d || "";
    }
  }

  function mapStatus(val) {
    if (val == null) return "Unknown";
    if (typeof val === "string") {
      if (val.toLowerCase().includes("inprogress") || val.toLowerCase().includes("in progress"))
        return "In Progress";
      if (val.toLowerCase().includes("resolved")) return "Resolved";
      if (val.toLowerCase().includes("closed")) return "Closed";
      if (val.toLowerCase().includes("open")) return "Open";
      return val;
    }
    switch (Number(val)) {
      case 0:
        return "Open";
      case 1:
        return "In Progress";
      case 2:
        return "Resolved";
      case 3:
        return "Closed";
      default:
        return String(val);
    }
  }

  function statusClass(val) {
    const s = mapStatus(val).toLowerCase();
    if (s.includes("open")) return "status-badge status-open";
    if (s.includes("progress")) return "status-badge status-progress";
    if (s.includes("resolved")) return "status-badge status-resolved";
    if (s.includes("closed")) return "status-badge status-closed";
    return "status-badge";
  }

  if (loading) return <div className="td-loading">Loading ticket...</div>;
  if (!ticket) return <div className="td-empty">Ticket not found.</div>;

  return (
    <div className="td-page">
      <div className="td-main">
        <div className="td-header">
          <div>
            <h1 className="td-title">{ticket.title ?? ticket.Title ?? "Ticket"}</h1>
            <div className="td-meta">
              <span className="td-priority">
                Priority: <strong>{ticket.priority ?? ticket.Priority ?? "N/A"}</strong>
              </span>
              <span className={statusClass(ticket.status ?? ticket.Status ?? ticket.state)}>
                {mapStatus(ticket.status ?? ticket.Status ?? ticket.state)}
              </span>
            </div>
          </div>
          <div className="td-actions">
            <button className="btn btn-ghost" onClick={loadTicket}>
              Refresh
            </button>
            <button className="btn btn-ghost" onClick={() => navigate(-1)}>
              Back
            </button>
          </div>
        </div>

        <div className="td-section description-card">
          <h3 className="section-title">Description</h3>
          <div className="section-body">
            {ticket.description ?? ticket.Description ?? ""}
          </div>
        </div>

        <div className="td-grid">
          <div className="td-left">
            <div className="card comments-card">
              <h3 className="section-title">
                Customer Comments{" "}
                <span className="comments-count">({comments?.length ?? 0})</span>
              </h3>

              {comments?.length === 0 && (
                <div className="no-comments">No customer comments yet.</div>
              )}

              <div className="comments-list">
                {comments?.map(c => (
                  <div className="comment" key={c.commentId ?? c.id}>
                    <div className="avatar">
                      {(c.userName ?? c.user?.name ?? "U").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="comment-body">
                      <div className="comment-head">
                        <strong className="comment-author">
                          {c.userName ?? c.user?.name ?? `User ${c.userId ?? "?"}`}
                        </strong>
                        <span className="comment-date">
                          {formatDate(c.createdDate ?? c.createdAt ?? c.created)}
                        </span>
                      </div>
                      <div className="comment-text">{c.message ?? c.text ?? ""}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="td-right">
            <div className="card info-card">
              <h4 className="section-title">Ticket Info</h4>
              <div className="info-row">
                <span>Created by:</span>{" "}
                <strong>{ticket.createdBy ?? ticket.CreatedBy ?? "Unknown"}</strong>
              </div>
              <div className="info-row">
                <span>Assigned to:</span>{" "}
                <strong>
                  {ticket.assignedTo ?? ticket.AssignedTo ?? ticket._assignedTo ?? "Unassigned"}
                </strong>
              </div>
              <div className="info-row">
                <span>Created:</span>{" "}
                <strong>
                  {formatDate(
                    ticket.createdDate ??
                      ticket.createdAt ??
                      ticket.CreatedAt ??
                      Date.now()
                  )}
                </strong>
              </div>
              <div className="info-row">
                <span>Ticket ID:</span>{" "}
                <strong>{ticket.ticketId ?? ticket.id ?? ticket.TicketId}</strong>
              </div>
            </div>

            {(!ticket.assignedTo && unassignedList?.length > 0) && (
              <div className="card unassigned-card">
                <h4 className="section-title">Other Unassigned Tickets</h4>
                <div className="unassigned-list">
                  {unassignedList.map(u => (
                    <div key={u.ticketId ?? u.id} className="unassigned-item">
                      <div className="u-title">{u.title ?? u.Title}</div>
                      <div className="u-meta">
                        Priority: {u.priority ?? u.Priority ?? 0}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="small muted">
                  Showing a few unassigned tickets fetched from API.
                </div>
              </div>
            )}
          </aside>
        </div>

        {err && <div className="td-error">{err}</div>}
      </div>
    </div>
  );
}
