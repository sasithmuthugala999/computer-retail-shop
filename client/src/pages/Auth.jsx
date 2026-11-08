import React, { useState } from "react";
import { loginUser } from "../api";
import { useNavigate } from "react-router-dom";

export default function Auth({ onAuthSuccess }) {
  const nav = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setMsg("");

    if (!form.email || !form.password) {
      return setMsg("❌ Email and password required.");
    }

    try {
      setLoading(true);

      const res = await loginUser({
        email: form.email,
        password: form.password
      });

      if (!res?.ok) {
        return setMsg(res?.error || "Login failed");
      }

      onAuthSuccess?.(res);

      if (res.user?.role === "admin") {
        nav("/admin");
      } else {
        nav("/shop");
      }
    } catch {
      setMsg("❌ Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="superAuthPage">
      <div className="superAuthBg" />

      <div className="superAuthWrap">
        <div className="superAuthLeft">
          <div className="superAuthBadge">Luxury Access</div>

          <h1 className="superAuthTitle">
            Enter Your <span>Account</span>
          </h1>

          <p className="superAuthText">
            Login to access your premium retail dashboard, saved PC builds,
            orders, admin tools and modern shopping experience.
          </p>
        </div>

        <div className="superAuthRight">
          <div className="superAuthTop">
            <div>
              <div className="superMiniText">Welcome back</div>
              <div className="superFormTitle">Sign In</div>
            </div>
            <div className="superGoldDot" />
          </div>

          <form className="superAuthForm" onSubmit={submit}>
            <div className="superField">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="example@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="superField">
              <label>Password</label>
              <div className="superPasswordWrap">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  className="superToggleBtn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="superLoginBtn" disabled={loading}>
              {loading ? "Signing In..." : "Login"}
            </button>

            {msg && <div className="superAuthMsg">{msg}</div>}

            <div className="superBottomText">
              Don’t have an account?
              <button
                type="button"
                className="superSwitchBtn"
                onClick={() => nav("/register")}
              >
                Register
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}