import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

export default function Layout({
  cart = [],
  removeFromCart,
  clearCart,
  user,
  token,
  onLogout
}) {
  const location = useLocation();

  const hideNav = location.pathname === "/auth" || location.pathname === "/register";

  const cartCount = cart.reduce(
    (sum, item) => sum + Number(item.qty || 1),
    0
  );

  return (
    <div className="app">
      {!hideNav && (
        <Header
          cart={cart}
          cartCount={cartCount}
          removeFromCart={removeFromCart}
          clearCart={clearCart}
          user={user}
          token={token}
          onLogout={onLogout}
        />
      )}

      <main className="main">
        <div className="shell">
          <Outlet />
        </div>
      </main>

      {!hideNav && <Footer />}
    </div>
  );
}