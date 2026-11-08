import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";
import { pool } from "./db.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

// =====================================================
// PATH HELPERS
// =====================================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =====================================================
// UPLOADS SETUP
// =====================================================
const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname || "");
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: function (req, file, cb) {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only jpg, jpeg, png, webp allowed"));
    }
  }
});

app.get("/api/admin/orders", requireAuth, requireAdmin, async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT 
        id,
        customer_name,
        customer_phone,
        customer_address,
        total,
        created_at
      FROM orders
      ORDER BY id DESC
    `);

    res.json({
      ok: true,
      orders
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      ok: false,
      error: "Fetch orders failed"
    });
  }
});
// =====================================================
// MIDDLEWARE
// =====================================================
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (origin.startsWith("http://localhost:")) return cb(null, true);
    return cb(new Error("CORS blocked"), false);
  },
  credentials: true
}));

app.options("*", cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

// =====================================================
// HTTP + SOCKET SERVER
// =====================================================
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// =====================================================
// AUTH HELPERS
// =====================================================
function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

  if (!token) {
    return res.status(401).json({ ok: false, error: "No token" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ ok: false, error: "Invalid token" });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ ok: false, error: "Admin only" });
  }
  next();
}

// =====================================================
// HEALTH
// =====================================================
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// =====================================================
// AUTH
// =====================================================
app.post("/api/auth/register", async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.message
    });
  }

  const { name, email, password } = parsed.data;

  try {
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length) {
      return res.status(400).json({
        ok: false,
        error: "Email already used"
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const [insertResult] = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)",
      [name, email, password_hash, "customer"]
    );

    const [rows] = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [insertResult.insertId]
    );

    const user = rows[0];
    const token = signToken(user);

    return res.json({
      ok: true,
      token,
      user
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Register failed"
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.message
    });
  }

  const { email, password } = parsed.data;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    const user = rows[0];

    if (!user) {
      return res.status(400).json({
        ok: false,
        error: "Invalid email or password"
      });
    }

    const ok = await bcrypt.compare(password, user.password_hash);

    if (!ok) {
      return res.status(400).json({
        ok: false,
        error: "Invalid email or password"
      });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = signToken(safeUser);

    return res.json({
      ok: true,
      token,
      user: safeUser
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Login failed"
    });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({
    ok: true,
    user: req.user
  });
});

// =====================================================
// PRODUCTS
// =====================================================
app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products ORDER BY id DESC"
    );

    return res.json(rows);
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "DB error"
    });
  }
});

// CREATE PRODUCT
app.post("/api/admin/products", requireAuth, requireAdmin, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    category: z.string().min(1),
    price: z.number().nonnegative(),
    stock: z.number().int().nonnegative(),
    image_url: z.string().optional().nullable()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.message
    });
  }

  const { name, category, price, stock, image_url } = parsed.data;

  try {
    const [result] = await pool.query(
      "INSERT INTO products (name, category, price, stock, image_url) VALUES (?,?,?,?,?)",
      [name, category, price, stock, image_url || null]
    );

    const [rows] = await pool.query(
      "SELECT * FROM products WHERE id = ?",
      [result.insertId]
    );

    const product = rows?.[0] || null;
    io.emit("product_created", product);

    return res.json({
      ok: true,
      product
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Product create failed"
    });
  }
});

// UPDATE PRODUCT
app.put("/api/admin/products/:id", requireAuth, requireAdmin, async (req, res) => {
  const schema = z.object({
    price: z.number().nonnegative().optional(),
    stock: z.number().int().nonnegative().optional()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.message
    });
  }

  const id = Number(req.params.id);
  const { price, stock } = parsed.data;

  try {
    if (price == null && stock == null) {
      return res.status(400).json({
        ok: false,
        error: "Nothing to update"
      });
    }

    const fields = [];
    const values = [];

    if (price != null) {
      fields.push("price=?");
      values.push(price);
    }

    if (stock != null) {
      fields.push("stock=?");
      values.push(stock);
    }

    values.push(id);

    await pool.query(
      `UPDATE products SET ${fields.join(", ")} WHERE id=?`,
      values
    );

    const [rows] = await pool.query(
      "SELECT * FROM products WHERE id = ?",
      [id]
    );

    const updated = rows?.[0] || null;
    io.emit("product_updated", updated);

    return res.json({
      ok: true,
      updated
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "DB error"
    });
  }
});

// DELETE PRODUCT
app.delete("/api/admin/products/:id", requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);

  try {
    await pool.query("DELETE FROM products WHERE id = ?", [id]);

    io.emit("product_deleted", { id });

    return res.json({
      ok: true
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Delete failed"
    });
  }
});

// UPLOAD PRODUCT IMAGE
app.post(
  "/api/admin/products/:id/image",
  requireAuth,
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!req.file) {
        return res.status(400).json({
          ok: false,
          error: "No image uploaded"
        });
      }

      const imageUrl = `/uploads/${req.file.filename}`;

      await pool.query(
        "UPDATE products SET image_url = ? WHERE id = ?",
        [imageUrl, id]
      );

      const [rows] = await pool.query(
        "SELECT * FROM products WHERE id = ?",
        [id]
      );

      const updated = rows?.[0] || null;
      io.emit("product_updated", updated);

      return res.json({
        ok: true,
        image_url: imageUrl,
        updated
      });
    } catch (err) {
      console.log(err);
      return res.status(500).json({
        ok: false,
        error: "Image upload failed"
      });
    }
  }
);

// =====================================================
// ORDERS
// =====================================================
app.post("/api/orders", async (req, res) => {
  const normalizedBody = {
    customer_name: req.body.customer_name,
    customer_phone: req.body.customer_phone ?? req.body.phone,
    customer_address: req.body.customer_address ?? req.body.address,
    items: req.body.items
  };

  const schema = z.object({
    customer_name: z.string().min(2),
    customer_phone: z.string().min(7),
    customer_address: z.string().min(5),
    items: z.array(
      z.object({
        product_id: z.number().int().positive(),
        qty: z.number().int().positive()
      })
    ).min(1)
  });

  const parsed = schema.safeParse(normalizedBody);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.message
    });
  }

  const {
    customer_name,
    customer_phone,
    customer_address,
    items
  } = parsed.data;

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const ids = items.map((i) => i.product_id);

    const [products] = await conn.query(
      `SELECT id, price, stock FROM products WHERE id IN (${ids.map(() => "?").join(",")})`,
      ids
    );

    const productMap = new Map(products.map((p) => [p.id, p]));

    let total = 0;

    for (const item of items) {
      const product = productMap.get(item.product_id);

      if (!product) throw new Error("Product not found");
      if (product.stock < item.qty) throw new Error("Not enough stock");

      total += Number(product.price) * item.qty;
    }

    const [orderResult] = await conn.query(
      "INSERT INTO orders (customer_name, customer_phone, customer_address, total) VALUES (?,?,?,?)",
      [customer_name, customer_phone, customer_address, total]
    );

    const orderId = orderResult.insertId;

    for (const item of items) {
      const product = productMap.get(item.product_id);

      await conn.query(
        "INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (?,?,?,?)",
        [orderId, item.product_id, item.qty, product.price]
      );

      await conn.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.qty, item.product_id]
      );
    }

    await conn.commit();

    for (const pid of ids) {
      const [rows] = await pool.query(
        "SELECT * FROM products WHERE id = ?",
        [pid]
      );
      io.emit("product_updated", rows[0]);
    }

    return res.json({
      ok: true,
      order_id: orderId,
      total
    });
  } catch (e) {
    await conn.rollback();
    return res.status(400).json({
      ok: false,
      error: e.message || "Order failed"
    });
  } finally {
    conn.release();
  }
});


// ---------- ADMIN ANALYTICS ----------
app.get("/api/admin/analytics", requireAuth, requireAdmin, async (req,res)=>{

  try{

    const [[sales]] = await pool.query(`
      SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(total),0) as total_revenue
      FROM orders
    `);

    const [topProducts] = await pool.query(`
      SELECT 
        p.name,
        SUM(oi.qty) as sold
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      GROUP BY oi.product_id
      ORDER BY sold DESC
      LIMIT 5
    `);

    res.json({
      ok:true,
      stats:sales,
      topProducts
    });

  }catch(e){

    console.log(e);
    res.status(500).json({
      ok:false,
      error:"Analytics failed"
    });

  }

});
// =====================================================
// PC BUILDS
// =====================================================
app.post("/api/builds", requireAuth, async (req, res) => {
  const schema = z.object({
    build_name: z.string().min(2),
    parts_json: z.any(),
    total: z.number().nonnegative()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.message
    });
  }

  const { build_name, parts_json, total } = parsed.data;

  try {
    const [result] = await pool.query(
      "INSERT INTO pc_builds (user_id, build_name, parts_json, total) VALUES (?,?,?,?)",
      [req.user.id, build_name, JSON.stringify(parts_json), total]
    );

    return res.json({
      ok: true,
      id: result.insertId
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Save build failed"
    });
  }
});

app.get("/api/builds", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, build_name, parts_json, total, created_at FROM pc_builds WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );

    return res.json({
      ok: true,
      builds: rows
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Fetch builds failed"
    });
  }
});

app.delete("/api/builds/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);

  try {
    await pool.query(
      "DELETE FROM pc_builds WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    return res.json({
      ok: true
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      ok: false,
      error: "Delete failed"
    });
  }
});

// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      ok: false,
      error: err.message
    });
  }

  if (err) {
    console.log(err);
    return res.status(400).json({
      ok: false,
      error: err.message || "Server error"
    });
  }

  next();
});

// =====================================================
// START
// =====================================================
const port = process.env.PORT || 5000;

httpServer.listen(port, () => {
  console.log("Server running on", port);
});