require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data");

async function seed() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/glow_beauty";
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log(`Seeded ${inserted.length} products`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();