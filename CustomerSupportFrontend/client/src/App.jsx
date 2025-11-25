import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CustomerDashboard from "./pages/CustomerDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TicketsList from "./pages/TicketsList";
import TicketDetails from "./pages/TicketDetails";
import UsersAdmin from "./pages/UsersAdmin";
import Landing from "./pages/Landing";
import CreateTicket from "./pages/CreateTicket";
import { useAuth } from "./auth/AuthContext";
import "./styles/common.css";

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role))
    return <div style={{ padding: 20 }}>403 Forbidden</div>;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/customer/dashboard"
          element={
            <PrivateRoute roles={["Customer"]}>
              <CustomerDashboard />
            </PrivateRoute>
          }
        />

        {/* optional direct route to the create ticket page */}
        <Route
          path="/customer/create"
          element={
            <PrivateRoute roles={["Customer"]}>
              <CreateTicket />
            </PrivateRoute>
          }
        />

        <Route
          path="/agent/dashboard"
          element={
            <PrivateRoute roles={["SupportAgent"]}>
              <AgentDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute roles={["Admin"]}>
              <AdminDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/tickets"
          element={
            <PrivateRoute>
              <TicketsList />
            </PrivateRoute>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <PrivateRoute>
              <TicketDetails />
            </PrivateRoute>
          }
        />

        <Route
          path="/users"
          element={
            <PrivateRoute roles={["Admin"]}>
              <UsersAdmin />
            </PrivateRoute>
          }
        />

        <Route path="*" element={<div style={{ padding: 20 }}>404 Not found</div>} />
      </Routes>
    </BrowserRouter>
  );
}
