import React, { useEffect, useState } from "react";
import api from "../api/api";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function Badge({ status }) {
  const cls =
    status === "New" ? "badge badge-new" :
    status === "Assigned" ? "badge badge-assigned" :
    status === "InProgress" ? "badge badge-inprogress" :
    "badge";
  return <span className={cls}>{status}</span>;
}

function tryAny(obj, keys = []) {
  for (const k of keys) {
    if (!obj) continue;
    if (k.includes('.')) {
      const parts = k.split('.');
      let cur = obj;
      for (const p of parts) {
        if (cur == null) { cur = null; break; }
        cur = cur[p];
      }
      if (cur != null) return cur;
    } else {
      if (obj[k] != null) return obj[k];
    }
  }
  return null;
}

function normalizeTicket(t) {
  const ticketId = tryAny(t, ["ticketId","id","TicketId","Id"]);
  const title = tryAny(t, ["title","subject","name","Title"]) ?? "(no title)";
  const description = tryAny(t, ["description","desc","body","Description"]) ?? "";
  const status = tryAny(t, ["status","state","ticketStatus","Status"]) ?? "New";
  const priority = tryAny(t, ["priority","priorityLevel","Priority"]) ?? "";

  const createdBy = tryAny(t, [
    "createdBy","createdById","CreatedBy","creator.id","creator.userId","creatorId","created_by","created_by_id"
  ]);

  const assignedTo = tryAny(t, [
    "assignedTo","assignedToId","AssignedTo","assignee.id","assignee.userId","assigneeId","assigned_to","assigned_to_id"
  ]);

  const assignedName = tryAny(t, [
    "assignedToName","assignee.name","assignee.fullName","assignedName","assigned_to_name"
  ]);

  return {
    original: t,
    ticketId,
    title,
    description,
    status,
    priority,
    _createdBy: createdBy,
    _assignedTo: assignedTo,
    _assignedName: assignedName
  };
}

export default function TicketsList({ showAssignedOnly = false, refreshKey = 0 }) {
  const [tickets, setTickets] = useState([]);
  const [err, setErr] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.listTickets();
        let list = Array.isArray(res) ? res : (res?.data ?? res?.value ?? []);
        if (!Array.isArray(list)) list = res ? [res] : [];

        const normalized = list.map(normalizeTicket);
        const userIdStr = user?.id != null ? String(user.id) : null;

        let filtered = normalized;
        if (showAssignedOnly && userIdStr) {
          filtered = normalized.filter(t => t._assignedTo != null && String(t._assignedTo) === userIdStr);
        } else if (user?.role === "Customer" && userIdStr) {
          filtered = normalized.filter(t => t._createdBy != null && String(t._createdBy) === userIdStr);
        }

        if (mounted) setTickets(filtered);
      } catch (e) {
        if (mounted) setErr(e.payload?.message || e.message);
      }
    })();
    return () => { mounted = false; };
  }, [showAssignedOnly, user, refreshKey]);

  return (
    <div>
      {err && <div style={{color:"red"}}>{err}</div>}
      <div>
        {tickets.length === 0 && <div className="small">No tickets to show.</div>}
        {tickets.map(t => (
          <div key={String(t.ticketId)} className="card" style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
            <div>
              <Link to={`/tickets/${t.ticketId}`}><strong>{t.title}</strong></Link>
              <div className="small">{t.description?.slice(0,120)}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <Badge status={t.status} />
              <div className="small">Priority: {t.priority}</div>
              <div className="small">Assigned: {t._assignedName ?? (t._assignedTo ?? "Unassigned")}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
