import React, { useState } from "react";
import { registerUser } from "../api";
import { useNavigate } from "react-router-dom";

export default function Register({ onAuthSuccess }) {
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [msg, setMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    setMsg("");

    if (!form.name || !form.email || !form.password) {
      return setMsg("❌ Fill all fields");
    }

    const res = await registerUser(form);

    if (!res?.ok) {
      return setMsg(res?.error || "Register failed");
    }

    onAuthSuccess?.(res);

    if (res.user?.role === "admin") {
      nav("/admin");
    } else {
      nav("/shop");
    }
  }

  return (
    <div className="authPage">
      <div className="authOverlay" />

      <div className="authCardModern">
        <div className="authLeft">
          <div className="authBadge">Create Account</div>

          <h1 className="authTitle">
            Join <span>Now</span>
          </h1>

          <p className="authText">
            Register to save builds and manage your PC orders.
          </p>
        </div>

        <div className="authRight">
          <div className="authHeading">Register</div>

          <form className="authFormModern" onSubmit={submit}>
            <div className="authField">
              <label>Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="authField">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="authField">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button type="submit" className="loginBtnMain">
              Register
            </button>

            {msg && <div className="authMsg">{msg}</div>}

            <div className="authBottomText">
              Already have account ?
              <button
                type="button"
                className="switchAuthBtn"
                onClick={() => nav("/auth")}
              >
                Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}