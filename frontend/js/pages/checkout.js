
import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { getCart, getCartTotal, syncCartWithServer } from "../api/cart.api.js";
import { createOrder } from "../api/orders.api.js";
import { isLoggedIn, getCurrentUser } from "../api/auth.api.js";
import { apiRequest } from "../api/config.js";

renderNavbar(document.getElementById("navbar"), "../");
renderFooter(document.getElementById("footer"), "../");

const SHIPPING_FEE = 50;            
const FREE_SHIPPING_OVER = 1000;    

const $ = (id) => document.getElementById(id);
const form = $("checkoutForm");
let currentShipping = 0;
const money = (n) => `${Number(n).toLocaleString("en-US")} EGP`;


const itemName  = (i) => i.name || i.title || i.product?.name || i.product?.title || "Item";
const itemPrice = (i) => Number(i.price ?? i.product?.price ?? 0);
const itemQty   = (i) => Number(i.quantity ?? i.qty ?? 1);
const itemImage = (i) => {
  const src = i.image || i.images?.[0] || "";
  
  return src && !/^(https?:|\/|\.\.\/|data:)/.test(src) ? `../${src}` : src;
};

async function renderSummary() {
  const cart = (await getCart()) || [];
  const list = $("summaryItems");
  list.innerHTML = "";

  cart.forEach((item) => {
    const li = document.createElement("li");
    li.className = "chk__item";

    const img = document.createElement("img");
    img.src = itemImage(item);
    img.alt = itemName(item);

    const info = document.createElement("div");
    const name = document.createElement("p");
    name.className = "chk__item-name";
    name.textContent = itemName(item);
    const qty = document.createElement("span");
    qty.className = "chk__item-qty";
    qty.textContent = `Qty: ${itemQty(item)}`;
    info.append(name, qty);

    const price = document.createElement("span");
    price.className = "chk__item-price";
    price.textContent = money(itemPrice(item) * itemQty(item));

    li.append(img, info, price);
    list.append(li);
  });

  const subtotal = Number(await getCartTotal()) || 0;
  const shipping = cart.length === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;

  currentShipping = shipping;
  $("subtotal").textContent = money(subtotal);
  $("shipping").textContent = shipping === 0 ? "Free" : money(shipping);
  $("total").textContent = money(subtotal + shipping);

  const note = $("shipNote");
  if (cart.length === 0) {
    note.textContent = `Free shipping on orders above ${FREE_SHIPPING_OVER.toLocaleString("en-US")} EGP`;
    note.classList.remove("is-free");
  } else if (subtotal >= FREE_SHIPPING_OVER) {
    note.textContent = "You got free shipping!";
    note.classList.add("is-free");
  } else {
    note.textContent = `Add ${money(FREE_SHIPPING_OVER - subtotal)} more to get free shipping`;
    note.classList.remove("is-free");
  }

  $("emptyMsg").hidden = cart.length > 0;
  $("placeOrder").disabled = cart.length === 0;
  return cart;
}


const rules = {
  fullName: (v) => v.trim().length >= 3 || "Enter your full name.",
  phone: (v) => /^01[0-25]\d{8}$/.test(v.trim()) || "Enter a valid Egyptian mobile number (11 digits).",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Enter a valid email address.",
  address: (v) => v.trim().length >= 6 || "Enter your street address.",
  city: (v) => v !== "" || "Select your city.",
  cardNumber: (v) => /^\d{16}$/.test(v.replace(/\s/g, "")) || "Card number must be 16 digits.",
  expiry: (v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v.trim()) || "Use the format MM/YY.",
  cvv: (v) => /^\d{3,4}$/.test(v) || "CVV must be 3 or 4 digits.",
};

function validateField(name) {
  const input = form.elements[name];
  const result = rules[name](input.value);
  const msg = document.querySelector(`[data-error-for="${name}"]`);
  const ok = result === true;
  input.classList.toggle("is-invalid", !ok);
  if (msg) msg.textContent = ok ? "" : result;
  return ok;
}

function fieldsToValidate() {
  const base = ["fullName", "phone", "email", "address", "city"];
  return form.elements.payment.value === "card"
    ? [...base, "cardNumber", "expiry", "cvv"]
    : base;
}

/* ---------- Events ---------- */
document.querySelectorAll('input[name="payment"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    $("cardFields").hidden = form.elements.payment.value !== "card";
  });
});

Object.keys(rules).forEach((name) => {
  form.elements[name].addEventListener("blur", () => validateField(name));
  form.elements[name].addEventListener("input", () => {
    if (form.elements[name].classList.contains("is-invalid")) validateField(name);
  });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!isLoggedIn()) {
    showToast("Please log in to place your order.", "error");
    setTimeout(() => (window.location.href = "login.html"), 1500);
    return;
  }

  const sync = await syncCartWithServer();
  if (sync.changed) {
    await renderSummary();
    showToast("Your bag was updated with the latest prices and stock. Please review your order.", "error");
    return;
  }

  const cart = (await getCart()) || [];
  if (cart.length === 0) {
    showToast("Your cart is empty.", "error");
    return;
  }

  const results = fieldsToValidate().map(validateField);
  if (results.includes(false)) {
    showToast("Please fix the highlighted fields.", "error");
    form.querySelector(".is-invalid")?.focus();
    return;
  }
  

  const data = Object.fromEntries(new FormData(form));
  const shippingInfo = {
    fullName: data.fullName.trim(),
    phone: data.phone.trim(),
    email: data.email.trim(),
    address: data.address.trim(),
    city: data.city.trim(),
    notes: (data.notes || "").trim(),
    paymentMethod: data.payment,
    shippingFee: currentShipping,
  };

  const btn = $("placeOrder");
  btn.disabled = true;

  try {
    for (const item of cart) {
      await apiRequest(`/products/${item._id ?? item.id}/purchase`, {
        method: "POST",
        body: { quantity: itemQty(item) },
      });
    }
    const order = createOrder(shippingInfo);   // also clears the cart itself
    showToast(order?.id ? `Order ${order.id} placed successfully!` : "Order placed successfully!");
    form.reset();
    $("cardFields").hidden = true;
    await renderSummary();
    setTimeout(() => (window.location.href = "../index.html"), 2000);
  } catch (err) {
    console.error(err);
    showToast(err?.message || "Could not place the order. Please try again.", "error");
    btn.disabled = false;
  }
});

syncCartWithServer().finally(renderSummary);


const user = isLoggedIn() ? getCurrentUser() : null;
if (user) {
  form.elements.fullName.value = user.name || user.fullName || "";
  form.elements.email.value = user.email || "";
}
