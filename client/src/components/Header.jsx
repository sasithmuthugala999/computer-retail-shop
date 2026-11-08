import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Header({
  cart = [],
  cartCount = 0,
  removeFromCart,
  clearCart,
  user,
  token,
  onLogout
}) {
  const location = useLocation();
  const nav = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  const isLoggedIn = !!token;

  function active(path) {
    return location.pathname === path ? "navlink active" : "navlink";
  }

  function handleLogoutClick() {
    setCartOpen(false);
    onLogout?.();
    nav("/auth");
  }

  return (
    <header className="header">
      <div className="shell headerShell">
        <Link to={isAdmin ? "/admin" : "/"} className="brand">
          <div className="brandMark" />
          <div>
            <div className="brandTop">Retail PC</div>
            <div className="brandSub">
              {isAdmin ? "Admin Control Center" : "Premium Hardware Store"}
            </div>
          </div>
        </Link>

        <nav className="nav">
          {!isAdmin && (
            <>
              <Link className={active("/")} to="/">Home</Link>
              <Link className={active("/shop")} to="/shop">Shop</Link>
              <Link className={active("/pc-builder")} to="/pc-builder">PC Builder</Link>
              {isLoggedIn && (
                <Link className={active("/my-builds")} to="/my-builds">My Builds</Link>
              )}
            </>
          )}

          {isAdmin && (
            <>
              <Link className={active("/admin")} to="/admin">Dashboard</Link>
              <Link className={active("/admin-orders")} to="/admin-orders">Orders</Link>
              <Link className={active("/admin-analytics")} to="/admin-analytics">Analytics</Link>
            </>
          )}
        </nav>

        <div className="navRight">
          {!isAdmin && (
            <div className="cartNavWrap">
              <button
                className="cartNavBtn"
                onClick={() => setCartOpen((prev) => !prev)}
                type="button"
              >
                <span className="cartIcon">🛒</span>
                {cartCount > 0 && <span className="cartBadge">{cartCount}</span>}
              </button>

              {cartOpen && (
                <div className="cartDropdown">
                  <div className="cartDropdownTop">
                    <div>
                      <div className="title" style={{ fontSize: 16 }}>Cart</div>
                      <div className="muted">Quick cart preview</div>
                    </div>

                    <button
                      className="btnMini"
                      type="button"
                      onClick={() => setCartOpen(false)}
                    >
                      ×
                    </button>
                  </div>

                  <div className="cartDropdownList">
                    {cart.length === 0 ? (
                      <div className="muted">Cart is empty</div>
                    ) : (
                      cart.map((item) => (
                        <div className="cartDropdownItem" key={item.id}>
                          <div>
                            <div className="cartName">{item.name}</div>
                            <div className="muted">
                              Qty: {item.qty || 1} • Rs {Number(item.price || 0).toFixed(2)}
                            </div>
                          </div>

                          <button
                            className="btnMini danger"
                            type="button"
                            onClick={() => removeFromCart?.(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="cartDropdownActions">
                    <button className="btn ghost" type="button" onClick={clearCart}>
                      Clear
                    </button>
                    <button className="btn primary" type="button" onClick={() => nav("/shop")}>
                      Open Shop
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {isLoggedIn ? (
            <>
              <div className="pill">
                <span className="dotGold" />
                {user?.name || "User"}
              </div>

              <button className="btn ghost" type="button" onClick={handleLogoutClick}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn">Login</Link>
              <Link to="/register" className="btn primary">Register</Link>
            </>
          )}
        </div>
      </div>

      <div className="headerGlow" />
    </header>
  );
}