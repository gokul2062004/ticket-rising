import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../auth/AuthContext";
import { Link } from "react-router-dom";
import CreateTicket from "./CreateTicket";
import "../styles/dashboard.css";
import { Plus, List, BarChart3, Search, HelpCircle, RefreshCcw, LogOut } from "lucide-react";

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [active, setActive] = useState("create");

  useEffect(() => {
    if (!user) return;
    loadTickets();
  }, [user]);

  async function loadTickets() {
    setLoading(true);
    setErr("");
    try {
      const res = await api.listTickets();
      const normalized = (res || []).map(normalizeTicket);
      const mine = normalized.filter(t => String(t._createdBy) === String(user?.id));
      setTickets(mine);
    } catch (e) {
      setErr(e?.payload?.message || e?.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }

  function handleCreated() {
    loadTickets();
    setActive("tickets");
  }

  function counts() {
    const total = tickets.length;
    const open = tickets.filter(
      t => !t.status || String(t.status) === "0" || String(t.status).toLowerCase() === "open"
    ).length;
    const assigned = tickets.filter(t => t._assignedTo).length;
    return { total, open, assigned };
  }

  const recentUnassigned = (tickets || []).filter(t => !t._assignedTo).slice(0, 6);

  return (
    <div className="leftbar-root">
      <aside className="leftbar">
        <div className="brand">Support</div>
        <nav className="leftnav">
          <button className={`navbtn ${active === "create" ? "active" : ""}`} onClick={() => setActive("create")}>
            <Plus size={18} />
            <span className="label">Create</span>
          </button>

          <button className={`navbtn ${active === "tickets" ? "active" : ""}`} onClick={() => setActive("tickets")}>
            <List size={18} />
            <span className="label">Tickets</span>
          </button>

          <button className={`navbtn ${active === "summary" ? "active" : ""}`} onClick={() => setActive("summary")}>
            <BarChart3 size={18} />
            <span className="label">Summary</span>
          </button>

          <button className={`navbtn ${active === "unassigned" ? "active" : ""}`} onClick={() => setActive("unassigned")}>
            <Search size={18} />
            <span className="label">Unassigned</span>
          </button>

          <button className={`navbtn ${active === "help" ? "active" : ""}`} onClick={() => setActive("help")}>
            <HelpCircle size={18} />
            <span className="label">Help</span>
          </button>

          <div className="nav-spacer" />

          <button className="navbtn" onClick={() => loadTickets()}>
            <RefreshCcw size={18} />
            <span className="label">Refresh</span>
          </button>

          <button className="navbtn" onClick={logout}>
            <LogOut size={18} />
            <span className="label">Logout</span>
          </button>
        </nav>
      </aside>

      <main className="leftbar-main">
        <header className="main-header">
          <div>
            <h2>Customer Dashboard</h2>
            <div className="small">Hi {user?.name || "Customer"}</div>
          </div>
        </header>

        <section className="panel-wrap">
          <div className={`panel ${active === "create" ? "visible" : "hidden"}`}>
            <div className="panel-title">Create a new ticket</div>
            <CreateTicket onCreated={handleCreated} />
          </div>

          <div className={`panel ${active === "tickets" ? "visible" : "hidden"}`}>
            <div className="panel-title">Your Tickets</div>
            {loading && <div className="small muted">Loading...</div>}
            {!loading && tickets.length === 0 && <div className="small muted">No tickets yet.</div>}
            {err && <div className="err">{err}</div>}
            <div className="tickets-scroll compact-list">
              {tickets.map(t => (
                <Link key={t.ticketId ?? t.id} to={`/tickets/${t.ticketId ?? t.id}`} className="ticket-list-item">
                  <div className="ticket-main">
                    <div className="ticket-title">{t.title}</div>
                    <div className="ticket-desc">{(t.description || "").slice(0, 120)}</div>
                  </div>
                  <div className="ticket-meta">
                    <div className="meta-row"><span>Priority</span><span>{t.priority ?? "Low"}</span></div>
                    <div className="meta-row"><span>Status</span><span>{t.status ?? "Open"}</span></div>
                    <div className="meta-row"><span>Assigned</span><span>{t._assignedTo ?? "Unassigned"}</span></div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className={`panel ${active === "summary" ? "visible" : "hidden"}`}>
            <div className="panel-title">Quick Summary</div>
            <div className="summary-grid">
              <div className="summary-card">
                <div className="summary-value">{counts().total}</div>
                <div className="summary-label">Your tickets</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">{counts().open}</div>
                <div className="summary-label">Open</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">{counts().assigned}</div>
                <div className="summary-label">Assigned</div>
              </div>
            </div>
          </div>

          <div className={`panel ${active === "unassigned" ? "visible" : "hidden"}`}>
            <div className="panel-title">Recent Unassigned</div>
            <div className="compact-list">
              {recentUnassigned.length === 0 && <div className="small muted">No unassigned tickets</div>}
              {recentUnassigned.map(t => (
                <Link key={t.ticketId ?? t.id} to={`/tickets/${t.ticketId ?? t.id}`} className="ticket-list-item">
                  <div className="ticket-main">
                    <div className="ticket-title">{t.title}</div>
                    <div className="ticket-desc">{(t.description || "").slice(0, 120)}</div>
                  </div>
                  <div className="ticket-meta">
                    <div className="meta-row"><span>Priority</span><span>{t.priority ?? 0}</span></div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className={`panel ${active === "help" ? "visible" : "hidden"}`}>
            <div className="panel-title">Help</div>
            <div className="card info-card">
              <div className="small muted">
                If you need faster help, mention urgency in the description or contact support.
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function normalizeTicket(t) {
  const createdBy =
    t.createdBy ??
    t.createdById ??
    (t.creator && (t.creator.userId ?? t.creator.id)) ??
    t.created_by ??
    t.created_by_id;
  const assignedTo =
    t.assignedTo ??
    t.assignedToId ??
    (t.assignee && (t.assignee.userId ?? t.assignee.id)) ??
    t.assigned_to ??
    t.assigned_by_id;
  return { ...t, _createdBy: createdBy, _assignedTo: assignedTo };
}
