import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function UsersAdmin() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.listUsers();
        setUsers(Array.isArray(res) ? res : (res?.data ?? []));
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  async function toggleUser(id, currentActive) {
    try {
      await api.setUserStatus(id, !currentActive);
      setUsers(users.map(u => (u.userId === id || u.id === id ? { ...u, isActive: !currentActive } : u)));
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="card">
      <h3>Users</h3>
      <table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th></th></tr></thead>
        <tbody>
          {users.map(u => (
            <tr key={u.userId ?? u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.isActive ? "Yes" : "No"}</td>
              <td><button onClick={() => toggleUser(u.userId ?? u.id, u.isActive)}>{u.isActive ? "Deactivate" : "Activate"}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
