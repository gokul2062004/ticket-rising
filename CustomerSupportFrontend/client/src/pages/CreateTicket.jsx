import React, { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function CreateTicket({ onCreated }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Low");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr(null);
    if (!title.trim()) { setErr("Title is required."); return; }
    setLoading(true);
    try {
      const payload = { title: title.trim(), description: description.trim(), priority };
      const created = await api.createTicket(payload);
      // Many backends return created object with id or ticketId
      const id = created?.ticketId ?? created?.id;
      if (onCreated) onCreated(created ?? {});
      if (id) {
        // navigate to details if backend returned id
        navigate(`/tickets/${id}`);
      } else {
        // fallback: reload current page
        window.location.reload();
      }
    } catch (error) {
      setErr(error?.payload?.message || error?.message || "Failed to create ticket");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <h3>Create a new ticket</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Short summary"
            style={{ width: "100%", padding: 8 }}
            required
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe the issue"
            rows={4}
            style={{ width: "100%", padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <select value={priority} onChange={e => setPriority(e.target.value)} style={{ padding: 8 }}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
        {err && <div style={{ color: "red", marginBottom: 8 }}>{err}</div>}
        <div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Ticket"}
          </button>
        </div>
      </form>
    </div>
  );
}
