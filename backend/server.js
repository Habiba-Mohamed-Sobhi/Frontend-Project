require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const Product = require("./models/Product");
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

function handleError(res, err) {
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Server error" });
}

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

app.post("/api/products", async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    handleError(res, err);
  }
});

app.put("/api/products/:id", async (req, res) => {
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

app.delete("/api/products/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid product id" });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------- Messages ----------
app.get("/api/messages", async (req, res) => {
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