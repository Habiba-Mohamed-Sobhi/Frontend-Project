const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const adminOnly = require("./middleware/auth");

const Product = require("./models/Product");
const Message = require("./models/Message");

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGO_URI or JWT_SECRET in backend/.env. Copy .env.example to .env first.");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

function handleError(res, err) {
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Server error" });
}

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------- Products ----------
app.get("/api/products", async (req, res) => {
  try {
    const { category, featured, search, sort } = req.query;
    const filter = {};
    if (category) filter.category = category.toLowerCase();
    if (featured !== undefined) filter.isFeatured = featured === "true";
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: safe, $options: "i" };
    }

    const sorts = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name: { name: 1 },
    };
    const products = await Product.find(filter).sort(sorts[sort] || {});
    res.json(products);
  } catch (err) {
    handleError(res, err);
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid product id" });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    handleError(res, err);
  }
});

app.post("/api/products", adminOnly, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    handleError(res, err);
  }
});

app.put("/api/products/:id", adminOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid product id" });
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    handleError(res, err);
  }
});

app.delete("/api/products/:id", adminOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid product id" });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    handleError(res, err);
  }
});

app.post("/api/products/:id/purchase", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid product id" });
    const qty = Number(req.body.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ error: "Quantity must be a positive whole number" });
    }
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { new: true }
    );
    if (!product) return res.status(400).json({ error: "Not enough stock or product not found" });
    res.json(product);
  } catch (err) {
    handleError(res, err);
  }
});

// ---------- Messages ----------
app.get("/api/messages", adminOnly, async (req, res) => {
  try {
    res.json(await Message.find().sort({ createdAt: -1 }));
  } catch (err) {
    handleError(res, err);
  }
});

app.post("/api/messages", async (req, res) => {
  try {
    const message = await Message.create(req.body);
    res.status(201).json(message);
  } catch (err) {
    handleError(res, err);
  }
});

// ---------- Start ----------
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });