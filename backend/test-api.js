// API tests. Start the server (npm run dev), then in a second terminal: npm run test:api
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const BASE = process.env.API_URL || "http://localhost:5000/api";
let passed = 0;
let failed = 0;
let token = "";

async function call(method, path, body, auth = true) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}

function check(name, ok) {
  ok ? passed++ : failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}

async function run() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("Missing ADMIN_EMAIL or ADMIN_PASSWORD in backend/.env. Copy .env.example to .env first.");
  }

  const login = await call("POST", "/auth/login", {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  check("POST /auth/login returns a token", login.status === 200 && Boolean(login.data?.token));
  if (!login.data?.token) {
    throw new Error("Admin login failed. Check ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run npm run seed.");
  }
  token = login.data.token;

  const noToken = await call("POST", "/products", {}, false);
  check("POST /products without a token returns 401", noToken.status === 401);

  const all = await call("GET", "/products");
  check("GET /products returns 200 and at least 10 products", all.status === 200 && all.data.length >= 10);

  const skin = await call("GET", "/products?category=skincare");
  check("category filter", skin.status === 200 && skin.data.length > 0 && skin.data.every((p) => p.category === "skincare"));

  const featured = await call("GET", "/products?featured=true");
  check("featured filter", featured.status === 200 && featured.data.length > 0 && featured.data.every((p) => p.isFeatured));

  const created = await call("POST", "/products", {
    name: "QA Test Product",
    category: "makeup",
    price: 100,
    description: "Temporary product created by the test script.",
    image: "assets/images/products/lip-gloss-1.jpg",
  });
  check("POST /products returns 201", created.status === 201);
  const id = created.data?._id;

  try {
    const one = await call("GET", `/products/${id}`);
    check("GET /products/:id returns 200", one.status === 200 && one.data._id === id);

    const updated = await call("PUT", `/products/${id}`, { price: 150 });
    check("PUT /products/:id saves the change", updated.status === 200 && updated.data.price === 150);

    const badUpdate = await call("PUT", `/products/${id}`, { price: -1 });
    check("PUT with invalid data returns 400", badUpdate.status === 400);
  } finally {
    const removed = await call("DELETE", `/products/${id}`);
    check("DELETE /products/:id returns 200", removed.status === 200);
  }

  check("deleted product returns 404", (await call("GET", `/products/${id}`)).status === 404);
  check("POST with missing fields returns 400", (await call("POST", "/products", {})).status === 400);

  for (const method of ["GET", "PUT", "DELETE"]) {
    const bad = await call(method, "/products/123", method === "PUT" ? { price: 1 } : undefined);
    check(`${method} with invalid id returns 400`, bad.status === 400);
    const missing = await call(method, "/products/000000000000000000000000", method === "PUT" ? { price: 1 } : undefined);
    check(`${method} with unknown id returns 404`, missing.status === 404);
  }

  const message = await call("POST", "/messages", {
    name: "QA Tester",
    email: "qa@example.com",
    subject: "Test message",
    message: "This message was created by the test script.",
  });
  check("POST /messages returns 201", message.status === 201);
  check("POST /messages with missing fields returns 400", (await call("POST", "/messages", {})).status === 400);

  const messages = await call("GET", "/messages");
  check("GET /messages includes the new message", messages.status === 200 && messages.data.some((m) => m._id === message.data?._id));

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
}

run().catch((err) => {
  console.error("Tests could not run. Is the server running?\n" + err.message);
  process.exitCode = 1;
});