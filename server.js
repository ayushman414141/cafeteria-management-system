const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// DB connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "my_cafe"
});

db.connect(err => {
  if (err) {
    console.log("DB Error:", err);
  } else {
    console.log("✅ MySQL Connected");
  }
});


// ================= LOGIN =================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  // 🔴 Admin login
  if (email === "admin@gmail.com" && password === "admin123") {
    return res.json({ status: "admin" });
  }

  // 🟢 User login
  const sql = "SELECT * FROM users WHERE email = ? AND password = ?";

  db.query(sql, [email, password], (err, results) => {
    if (err) return res.json({ status: "error" });

    if (results.length > 0) {
      res.json({ status: "user" });
    } else {
      res.json({ status: "invalid" });
    }
  });
});


// ================= SIGNUP =================
app.post("/signup", (req, res) => {
  const { name, email, password } = req.body;

  const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

  db.query(sql, [name, email, password], (err, result) => {
    if (err) return res.json({ status: "error" });

    res.json({ status: "success" });
  });
});


// ================= ORDERS =================

// Place Order
app.post("/place-order", (req, res) => {
  const { order, total } = req.body;

  const items = JSON.stringify(order);

  const sql = "INSERT INTO orders (items, total) VALUES (?, ?)";

  db.query(sql, [items, total], (err) => {
    if (err) return res.json({ status: "error" });

    res.json({ status: "success" });
  });
});

// Get Orders
app.get("/orders", (req, res) => {
  const sql = "SELECT * FROM orders ORDER BY id DESC";

  db.query(sql, (err, results) => {
    if (err) return res.json([]);

    const orders = results.map(order => ({
      ...order,
      items: JSON.parse(order.items)
    }));

    res.json(orders);
  });
});

// Update Status
app.post("/update-status", (req, res) => {
  const { id, status } = req.body;

  const sql = "UPDATE orders SET status = ? WHERE id = ?";

  db.query(sql, [status, id], (err) => {
    if (err) return res.json({ status: "error" });

    res.json({ status: "success" });
  });
});

// Delete Order
app.delete("/delete-order/:id", (req, res) => {
  const id = req.params.id;

  const sql = "DELETE FROM orders WHERE id = ?";

  db.query(sql, [id], (err) => {
    if (err) return res.json({ status: "error" });

    res.json({ status: "deleted" });
  });
});


// ================= START SERVER =================
app.listen(3000, () => {
  console.log("🔥 Server running at http://localhost:3000");
});