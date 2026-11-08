import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  adminUpdateProduct,
  adminUploadProductImage,
  adminCreateProduct,
  adminDeleteProduct
} from "../api";

export default function Admin({ products = [], onReload }) {

  const nav = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";

  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "pc_part",
    price: "",
    stock: "",
    image_url: ""
  });

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return products.filter((p) =>
      query ? String(p.name || "").toLowerCase().includes(query) : true
    );
  }, [products, q]);

  const stats = useMemo(() => {

    const totalProducts = products.length;

    const totalStock = products.reduce(
      (sum, p) => sum + Number(p.stock || 0),
      0
    );

    const inventoryValue = products.reduce(
      (sum, p) => sum + Number(p.price || 0) * Number(p.stock || 0),
      0
    );

    const lowStock = products.filter(p => Number(p.stock) < 5);

    return {
      totalProducts,
      totalStock,
      inventoryValue,
      lowStock
    };

  }, [products]);

  async function updateProduct(product, patch) {

    setMsg("");

    if (!token) return setMsg("❌ Login first.");
    if (!isAdmin) return setMsg("❌ Admin only.");

    try {

      const res = await adminUpdateProduct(product.id, patch, token);

      if (!res?.ok) {
        setMsg(res?.error || "Update failed");
        return;
      }

      setMsg("✅ Product updated");

      onReload?.();

    } catch (err) {

      console.error(err);
      setMsg("❌ Server error");

    }

  }

  async function uploadImage(product, file) {

    setMsg("");

    if (!file) return;
    if (!token) return setMsg("❌ Login first.");
    if (!isAdmin) return setMsg("❌ Admin only.");

    try {

      const res = await adminUploadProductImage(product.id, file, token);

      if (!res?.ok) {
        setMsg(res?.error || "Upload failed");
        return;
      }

      setMsg("✅ Image uploaded");

      onReload?.();

    } catch (err) {

      console.error(err);
      setMsg("❌ Server error");

    }

  }

  async function createProduct() {

    setMsg("");

    if (!newProduct.name.trim()) {
      setMsg("❌ Product name required");
      return;
    }

    if (!token) return setMsg("❌ Login first.");
    if (!isAdmin) return setMsg("❌ Admin only.");

    try {

      const res = await adminCreateProduct(
        {
          ...newProduct,
          price: Number(newProduct.price || 0),
          stock: Number(newProduct.stock || 0)
        },
        token
      );

      if (!res?.ok) {
        setMsg(res?.error || "Create failed");
        return;
      }

      setMsg("✅ Product created");

      setNewProduct({
        name: "",
        category: "pc_part",
        price: "",
        stock: "",
        image_url: ""
      });

      onReload?.();

    } catch (err) {

      console.error(err);
      setMsg("❌ Server error");

    }

  }

  async function deleteProduct(product) {

    if (!window.confirm("Delete product?")) return;

    setMsg("");

    try {

      const res = await adminDeleteProduct(product.id, token);

      if (!res?.ok) {
        setMsg(res?.error || "Delete failed");
        return;
      }

      setMsg("🗑 Product deleted");

      onReload?.();

    } catch {

      setMsg("❌ Server error");

    }

  }

  return (

    <div className="adminPremiumPage">

      <div className="pageHead adminPremiumHead">

        <div>
          <div className="title">Admin Dashboard</div>
          <div className="muted">Next-level inventory management</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>

          <button
            className="btn"
            onClick={() => nav("/admin-orders")}
          >
            Orders
          </button>

          <button
            className="btn"
            onClick={() => nav("/admin-analytics")}
          >
            Analytics
          </button>

          <button
            className="btn ghost"
            onClick={() => onReload?.()}
          >
            Refresh
          </button>

          <div className="pill">
            <span className="dotGold" />
            {isAdmin ? "Admin Access" : "User Access"}
          </div>

        </div>

      </div>

      {msg && <div className="warn">{msg}</div>}

      {/* STATS */}

      <div className="grid3">

        <div className="card">
          <div className="muted">Products</div>
          <div className="title">{stats.totalProducts}</div>
        </div>

        <div className="card">
          <div className="muted">Total Stock</div>
          <div className="title">{stats.totalStock}</div>
        </div>

        <div className="card">
          <div className="muted">Inventory Value</div>
          <div className="title">
            Rs {stats.inventoryValue.toLocaleString()}
          </div>
        </div>

      </div>

      {/* LOW STOCK ALERT */}

      {stats.lowStock.length > 0 && (

        <div className="card">

          <div className="title">
            ⚠ Low Stock Products
          </div>

          {stats.lowStock.map(p => (

            <div key={p.id} className="muted">
              {p.name} — Stock: {p.stock}
            </div>

          ))}

        </div>

      )}

      {/* ADD PRODUCT */}

      <div className="card adminFilterCard">

        <div className="title" style={{ marginBottom: 12 }}>
          Add Product
        </div>

        <div className="adminGrid">

          <input
            className="input"
            placeholder="Product name"
            value={newProduct.name}
            onChange={(e) =>
              setNewProduct({ ...newProduct, name: e.target.value })
            }
          />

          <select
            className="input"
            value={newProduct.category}
            onChange={(e) =>
              setNewProduct({ ...newProduct, category: e.target.value })
            }
          >
            <option value="pc_part">PC Part</option>
            <option value="mobile">Mobile</option>
            <option value="accessory">Accessory</option>
          </select>

          <input
            className="input"
            placeholder="Price"
            value={newProduct.price}
            onChange={(e) =>
              setNewProduct({ ...newProduct, price: e.target.value })
            }
          />

          <input
            className="input"
            placeholder="Stock"
            value={newProduct.stock}
            onChange={(e) =>
              setNewProduct({ ...newProduct, stock: e.target.value })
            }
          />

          <button
            className="btn primary"
            onClick={createProduct}
          >
            Add Product
          </button>

        </div>

      </div>

      {/* PRODUCT GRID */}

      <div className="adminPremiumGrid">

        {filtered.map(product => (

          <AdminProductCard
            key={product.id}
            product={product}
            onSave={updateProduct}
            onUpload={uploadImage}
            onDelete={deleteProduct}
          />

        ))}

      </div>

    </div>

  );

}

function AdminProductCard({ product, onSave, onUpload, onDelete }) {

  const [price, setPrice] = useState(product.price);
  const [stock, setStock] = useState(product.stock);
  const [file, setFile] = useState(null);

  const preview = file ? URL.createObjectURL(file) : null;

  const imageSrc =
    preview ||
    (product.image_url
      ? product.image_url.startsWith("http")
        ? product.image_url
        : `http://localhost:5000${product.image_url}`
      : null);

  return (

    <div className="itemCard adminPremiumCard">

      <div className="premiumItemTop">

        <div>
          <div className="itemCardName">{product.name}</div>
          <div className="muted">Product ID: {product.id}</div>
        </div>

        <div className="pill small">
          {product.category}
        </div>

      </div>

      <div className="adminImageBox">

        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.name}
            className="adminProductImage"
          />
        ) : (
          <div className="adminProductPlaceholder">
            No Image
          </div>
        )}

      </div>

      <input
        className="input"
        type="file"
        onChange={(e) =>
          setFile(e.target.files?.[0] || null)
        }
      />

      <button
        className="btn primary"
        onClick={() => onUpload(product, file)}
      >
        Upload Image
      </button>

      <div className="adminEditGrid">

        <input
          className="input"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <input
          className="input"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

      </div>

      <div className="adminCardBottom">

        <button
          className="btn primary"
          onClick={() =>
            onSave(product, {
              price: Number(price),
              stock: Number(stock)
            })
          }
        >
          Update
        </button>

        <button
          className="btn danger"
          onClick={() => onDelete(product)}
        >
          Delete
        </button>

      </div>

    </div>

  );

}