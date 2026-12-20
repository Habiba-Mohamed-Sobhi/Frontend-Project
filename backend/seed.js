const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function seed() {
  const uri = process.env.MONGO_URI;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!uri || !adminEmail || !adminPassword) {
    console.error("Missing MONGO_URI, ADMIN_EMAIL, or ADMIN_PASSWORD in backend/.env. Copy .env.example to .env first.");
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log(`Seeded ${inserted.length} products`);
    const email = adminEmail.toLowerCase();
    await User.findOneAndUpdate(
      { email },
      { name: "Admin", email, password: await bcrypt.hash(adminPassword, 10), role: "admin" },
      { upsert: true }
    );
    console.log(`Admin account ready: ${email}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();