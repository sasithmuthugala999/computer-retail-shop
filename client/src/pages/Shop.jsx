import React, { useMemo, useState } from "react";
import { createOrder } from "../api";

function ProductImage({ product }) {
  const rawSrc = product?.image_url || "";

  const src = rawSrc
    ? rawSrc.startsWith("http")
      ? rawSrc
      : `http://localhost:5000${rawSrc}`
    : null;

  return (
    <div className="ultraProductImageWrap">
      {src ? (
        <img
          src={src}
          alt={product?.name || "Product"}
          className="ultraProductImage"
        />
      ) : (
        <div className="ultraProductPlaceholder">
          <div className="ultraPlaceholderGlow" />
          <div className="ultraPlaceholderText">
            {product?.category === "mobile"
              ? "Mobile"
              : product?.category === "accessory"
              ? "Accessory"
              : "PC Part"}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Shop({ products = [] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [cart, setCart] = useState([]);
  const [msg, setMsg] = useState("");
  const [toast, setToast] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    return products
      .filter((p) => (cat === "all" ? true : p.category === cat))
      .filter((p) =>
        query ? String(p.name || "").toLowerCase().includes(query) : true
      );
  }, [products, q, cat]);

  const total = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
      0
    );
  }, [cart]);

  function showToast(text) {
    setToast(text);
    setTimeout(() => {
      setToast("");
    }, 2500);
  }

  function addToCart(product) {
    setMsg("");

    setCart((prev) => {
      const existing = prev.find((x) => x.id === product.id);

      if (existing) {
        return prev.map((x) =>
          x.id === product.id ? { ...x, qty: x.qty + 1 } : x
        );
      }

      return [...prev, { ...product, qty: 1 }];
    });

    showToast(`${product.name} added to cart`);
  }

  function increaseQty(id) {
    setCart((prev) =>
      prev.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x))
    );
  }

  function decreaseQty(id) {
    setCart((prev) =>
      prev
        .map((x) =>
          x.id === id ? { ...x, qty: Math.max(1, x.qty - 1) } : x
        )
        .filter(Boolean)
    );
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((x) => x.id !== id));
  }

  function clearCart() {
    setCart([]);
    setMsg("");
  }

  async function checkout() {
    setMsg("");

    if (cart.length === 0) {
      setMsg("❌ Cart is empty.");
      return;
    }

    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim()
    ) {
      setMsg("❌ Fill customer details first.");
      return;
    }

    try {
      const payload = {
        customer_name: customer.name,
        customer_phone: customer.phone,
        customer_address: customer.address,
        items: cart.map((item) => ({
          product_id: item.id,
          qty: Number(item.qty || 1)
        }))
      };

      const res = await createOrder(payload);

      if (!res?.ok) {
        setMsg(res?.error || "❌ Checkout failed");
        return;
      }

      setMsg(`✅ Order placed successfully! Order ID: ${res.order_id}`);
      showToast("Order placed successfully");

      setCart([]);
      setCustomer({
        name: "",
        phone: "",
        address: ""
      });
    } catch (err) {
      console.error(err);
      setMsg("❌ Server error");
    }
  }

  return (
    <div className="ultraShopPage">
      <div className="ultraShopGlow glowA" />
      <div className="ultraShopGlow glowB" />

      <section className="ultraShopHero">
        <div>
          <div className="ultraShopBadge">PREMIUM TECH STORE</div>

          <h1 className="ultraShopTitle">
            Shop <span>Next-Level</span> Hardware
          </h1>

          <p className="ultraShopText">
            Premium gaming components, mobile devices, accessories and
            performance-ready hardware — all in one futuristic store.
          </p>
        </div>

        <div className="ultraShopHeroStats">
          <div className="ultraHeroStat">
            <div className="ultraHeroStatValue">{filtered.length}</div>
            <div className="ultraHeroStatLabel">Products</div>
          </div>

          <div className="ultraHeroStat">
            <div className="ultraHeroStatValue">{cart.length}</div>
            <div className="ultraHeroStatLabel">Cart Items</div>
          </div>

          <div className="ultraHeroStat">
            <div className="ultraHeroStatValue">Rs {total.toFixed(0)}</div>
            <div className="ultraHeroStatLabel">Current Total</div>
          </div>
        </div>
      </section>

      <section className="ultraShopLayout">
        <div className="ultraShopLeft">
          <div className="card ultraFilterCard">
            <div className="ultraFilterTop">
              <div>
                <div className="title">Browse Products</div>
                <div className="muted">Search and filter items instantly</div>
              </div>
            </div>

            <div className="ultraFilterRow">
              <input
                className="input"
                placeholder="Search products..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />

              <select
                className="input"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="pc_part">PC Parts</option>
                <option value="mobile">Mobile</option>
                <option value="accessory">Accessory</option>
              </select>
            </div>
          </div>

          <div className="ultraProductsGrid">
            {filtered.length === 0 ? (
              <div className="card ultraEmptyCard">
                <div className="title">No products found</div>
                <div className="muted">Try another search or category.</div>
              </div>
            ) : (
              filtered.map((product) => (
                <div className="ultraProductCard" key={product.id}>
                  <ProductImage product={product} />

                  <div className="ultraProductBody">
                    <div className="ultraProductTop">
                      <div>
                        <div className="ultraProductName">{product.name}</div>
                        <div className="muted" style={{ marginTop: 4 }}>
                          Premium inventory item
                        </div>
                      </div>

                      <div className="pill small">
                        <span className="dotGold" />
                        {product.category}
                      </div>
                    </div>

                    <div className="ultraProductMeta">
                      <div className="ultraMetaBox">
                        <span className="muted">Stock</span>
                        <strong>{product.stock ?? 0}</strong>
                      </div>

                      <div className="ultraMetaBox">
                        <span className="muted">Price</span>
                        <strong className="ultraPrice">
                          Rs {Number(product.price || 0).toFixed(2)}
                        </strong>
                      </div>
                    </div>

                    <button
                      className="btn primary ultraAddBtn"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="ultraShopRight">
          <div className="card ultraCartCard">
            <div className="ultraCartTop">
              <div>
                <div className="title">Your Cart</div>
                <div className="muted">Animated premium checkout panel</div>
              </div>

              <div className="badge">Rs {total.toFixed(2)}</div>
            </div>

            <div className="ultraCartList">
              {cart.length === 0 ? (
                <div className="ultraEmptyCart">
                  <div className="title" style={{ fontSize: 16 }}>
                    Cart is empty
                  </div>
                  <div className="muted">Add some products to continue.</div>
                </div>
              ) : (
                cart.map((item) => (
                  <div className="ultraCartRow" key={item.id}>
                    <div>
                      <div className="cartName">{item.name}</div>
                      <div className="muted">
                        Rs {Number(item.price || 0).toFixed(2)}
                      </div>
                    </div>

                    <div className="cartRight">
                      <button
                        className="btnMini"
                        onClick={() => decreaseQty(item.id)}
                      >
                        -
                      </button>

                      <div className="qty">{item.qty}</div>

                      <button
                        className="btnMini"
                        onClick={() => increaseQty(item.id)}
                      >
                        +
                      </button>

                      <button
                        className="btnMini danger"
                        onClick={() => removeFromCart(item.id)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="hr" />

            <div className="ultraCheckoutForm">
              <div className="title" style={{ fontSize: 16 }}>
                Customer Details
              </div>

              <input
                className="input"
                placeholder="Customer name"
                value={customer.name}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, name: e.target.value }))
                }
              />

              <input
                className="input"
                placeholder="Phone number"
                value={customer.phone}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, phone: e.target.value }))
                }
              />

              <textarea
                className="input"
                rows={4}
                placeholder="Address"
                value={customer.address}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, address: e.target.value }))
                }
              />

              <div className="ultraCheckoutActions">
                <button
                  className="btn primary"
                  onClick={checkout}
                  disabled={cart.length === 0}
                >
                  Checkout Now
                </button>

                <button className="btn ghost" onClick={clearCart}>
                  Clear Cart
                </button>
              </div>

              {msg && <div className="warn">{msg}</div>}
            </div>
          </div>
        </div>
      </section>

      {toast && <div className="toastUltra">{toast}</div>}
    </div>
  );
}

