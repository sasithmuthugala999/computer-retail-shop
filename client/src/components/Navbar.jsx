import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

function Tab({ to, children }) {
  return (
    <NavLink to={to} className={({ isActive }) => `navlink ${isActive ? "active" : ""}`}>
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const nav = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    nav("/auth");
  }

  return (
    <header className="header">
      <div className="shell headerShell">
        <div className="brand" onClick={() => nav("/")}>
          <span className="brandMark" />
          <div className="brandText">
            <div className="brandTop">TEAM-ZONE</div>
            <div className="brandSub">Dark Red • Gold • Final</div>
          </div>
        </div>

        <nav className="nav">
          <Tab to="/">Home</Tab>
          <Tab to="/shop">Shop</Tab>
          <Tab to="/pc-builder">PC Builder</Tab>
          <Tab to="/my-builds">My Builds</Tab>
          <Tab to="/admin">Admin</Tab>
        </nav>

        <div className="navRight">
          {token ? (
            <>
              <div className="pill">
                <span className="dotGold" />
                {user?.name || "User"} {user?.role ? `(${user.role})` : ""}
              </div>
              <button className="btn ghost" onClick={logout}>Logout</button>
            </>
          ) : (
            <button className="btn" onClick={() => nav("/auth")}>Login</button>
          )}
        </div>
      </div>
      <div className="headerGlow" />
    </header>
  );
}