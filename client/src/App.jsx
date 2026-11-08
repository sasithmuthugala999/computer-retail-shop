import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import AnimatedCursor from "./components/AnimatedCursor.jsx";

import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import PcBuilder from "./pages/PcBuilder.jsx";
import MyBuilds from "./pages/MyBuilds.jsx";
import Admin from "./pages/Admin.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminAnalytics from "./pages/AdminAnalytics.jsx";
import Auth from "./pages/Auth.jsx";
import Register from "./pages/Register.jsx";

import { fetchProducts } from "./api";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchProducts();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Product load error:", err);
      }
    })();
  }, []);

  function handleAuthSuccess(res) {
    if (!res?.token || !res?.user) return;

    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res.user));

    setToken(res.token);
    setUser(res.user);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setCart([]);
  }

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);

      if (existing) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, qty: (p.qty || 1) + 1 } : p
        );
      }

      return [...prev, { ...product, qty: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((p) => p.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  async function reloadProducts() {
    const data = await fetchProducts();
    setProducts(Array.isArray(data) ? data : []);
  }

  return (
    <>
      <AnimatedCursor />

      <Routes>
        <Route
          element={
            <Layout
              cart={cart}
              removeFromCart={removeFromCart}
              clearCart={clearCart}
              user={user}
              token={token}
              onLogout={handleLogout}
            />
          }
        >
          <Route path="/" element={<Home />} />

          <Route
            path="/shop"
            element={
              user?.role === "admin" ? (
                <Navigate to="/admin" replace />
              ) : (
                <Shop
                  products={products}
                  addToCart={addToCart}
                  cart={cart}
                  setCart={setCart}
                  clearCart={clearCart}
                />
              )
            }
          />

          <Route
            path="/pc-builder"
            element={
              user?.role === "admin" ? (
                <Navigate to="/admin" replace />
              ) : (
                <PcBuilder
                  products={products}
                  addToCart={addToCart}
                  token={token}
                />
              )
            }
          />

          <Route
            path="/my-builds"
            element={
              token ? (
                user?.role === "admin" ? (
                  <Navigate to="/admin" replace />
                ) : (
                  <MyBuilds token={token} />
                )
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />

          <Route
            path="/admin"
            element={
              user?.role === "admin" ? (
                <Admin products={products} onReload={reloadProducts} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/admin-orders"
            element={
              user?.role === "admin" ? (
                <AdminOrders />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/admin-analytics"
            element={
              user?.role === "admin" ? (
                <AdminAnalytics />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/auth"
            element={
              token ? (
                <Navigate to={user?.role === "admin" ? "/admin" : "/shop"} replace />
              ) : (
                <Auth onAuthSuccess={handleAuthSuccess} />
              )
            }
          />

          <Route
            path="/register"
            element={
              token ? (
                <Navigate to={user?.role === "admin" ? "/admin" : "/shop"} replace />
              ) : (
                <Register onAuthSuccess={handleAuthSuccess} />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}