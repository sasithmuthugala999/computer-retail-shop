import React, { useEffect, useState } from "react";
import { adminFetchOrders } from "../api";

export default function AdminOrders() {
  const token = localStorage.getItem("token");
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setMsg("");

    try {
      const res = await adminFetchOrders(token);

      if (!res?.ok) {
        setMsg(res?.error || "Failed to load orders");
        return;
      }

      setOrders(Array.isArray(res.orders) ? res.orders : []);
    } catch (err) {
      console.error(err);
      setMsg("Server error");
    }
  }

  return (
    <div className="adminPremiumPage">
      <div className="pageHead">
        <div>
          <div className="title">Admin Orders</div>
          <div className="muted">Customer order management</div>
        </div>

        <button className="btn ghost" onClick={loadOrders}>
          Refresh
        </button>
      </div>

      {msg && <div className="warn">{msg}</div>}

      <div className="adminPremiumGrid">
        {orders.length === 0 ? (
          <div className="card emptyStateCard">
            <div className="title">No orders yet</div>
            <div className="muted">Customer orders will appear here.</div>
          </div>
        ) : (
          orders.map((order) => (
            <div className="itemCard adminPremiumCard" key={order.id}>
              <div className="premiumItemTop">
                <div>
                  <div className="itemCardName">Order #{order.id}</div>
                  <div className="muted" style={{ marginTop: 4 }}>
                    {order.created_at
                      ? String(order.created_at).slice(0, 19).replace("T", " ")
                      : "No date"}
                  </div>
                </div>

                <div className="pill small">
                  <span className="dotGold" />
                  Rs {Number(order.total || 0).toFixed(2)}
                </div>
              </div>

              <div className="adminEditGrid">
                <div className="adminFieldBox">
                  <label className="muted">Customer Name</label>
                  <div className="input">{order.customer_name}</div>
                </div>

                <div className="adminFieldBox">
                  <label className="muted">Phone</label>
                  <div className="input">{order.customer_phone}</div>
                </div>
              </div>

              <div className="adminFieldBox" style={{ marginTop: 10 }}>
                <label className="muted">Address</label>
                <div className="input">{order.customer_address}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}