/* Person 4 — Cart page.
   Cart data lives in Person 9's cart.api.js (localStorage); this file only renders it
   and wires the user actions. Layout pieces come from Person 8's shared components. */

import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { openModal } from "../components/modal.js";
import {
  getCart,
  getCartTotal,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  syncCartWithServer
} from "../api/cart.api.js";
import { addToWishlist, isInWishlist } from "../api/wishlist.api.js";

/* Shared layout */
const navbarContainer = document.getElementById("navbar");
renderNavbar(navbarContainer, "../");
renderFooter(document.getElementById("footer"), "../");
navbarContainer
  ?.querySelector('.navbar-actions a[href$="pages/cart.html"]')
  ?.setAttribute("aria-current", "page");

/* DOM references */
const layout = document.getElementById("cart-layout");
const list = document.getElementById("cart-list");
const countLabel = document.getElementById("cart-count");
const emptyState = document.getElementById("cart-empty");
const clearButton = document.getElementById("cart-clear");
const summaryItems = document.getElementById("cart-summary-items");
const summarySubtotal = document.getElementById("cart-summary-subtotal");
const summarySavingRow = document.getElementById("cart-summary-saving-row");
const summarySaving = document.getElementById("cart-summary-saving");
const summaryTotal = document.getElementById("cart-summary-total");

/* Same price format as the Shop and Product pages, so prices look identical across the site. */
const moneyFormatter = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0
});

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) ? moneyFormatter.format(price) : "Price unavailable";
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function getProductId(item) {
  return item._id ?? item.id;
}

/* ---------- Rendering ---------- */

function renderCartItem(item) {
  const rawId = getProductId(item);
  const id = escapeHTML(rawId);
  const name = escapeHTML(item.name || "Beauty essential");
  const category = escapeHTML(item.categoryName || item.category || "Beauty");
  const link = `product.html?id=${encodeURIComponent(rawId)}`;
  const quantity = Number(item.quantity) || 1;
  const stock = Number(item.stock) || 0;
  const price = Number(item.price) || 0;
  const oldPrice = Number(item.oldPrice);
  const hasDiscount = Number.isFinite(oldPrice) && oldPrice > price;
  const atMax = stock > 0 && quantity >= stock;
  const wished = isInWishlist(rawId);

  return `
    <li class="cart-item" data-cart-item="${id}">
      <a class="cart-item__image" href="${link}" aria-label="View ${name} details">
        <img src="../${escapeHTML(item.image || "")}" alt="${name}" loading="lazy" width="120" height="140">
      </a>

      <div class="cart-item__info">
        <p class="cart-item__category">${category}</p>
        <h3 class="cart-item__name"><a href="${link}">${name}</a></h3>
        <p class="cart-item__unit">
          ${formatPrice(price)}
          ${hasDiscount ? `<span class="cart-item__old-price">${formatPrice(oldPrice)}</span>` : ""}
        </p>
        ${atMax ? `<p class="cart-item__stock-note">Only ${stock} in stock</p>` : ""}
        <div class="cart-item__actions">
          <button type="button" class="cart-link" data-move-wishlist="${id}" ${wished ? "disabled" : ""}>
            ${wished ? "In wishlist ♥" : "Move to wishlist"}
          </button>
          <button type="button" class="cart-link cart-link--danger" data-remove="${id}">Remove</button>
        </div>
      </div>

      <div class="cart-qty" role="group" aria-label="Quantity for ${name}">
        <button type="button" class="cart-qty__btn" data-qty-step="-1" data-id="${id}" aria-label="Decrease quantity">−</button>
        <input class="cart-qty__input" type="number" inputmode="numeric" min="1" max="${stock || ""}" step="1"
          value="${quantity}" data-qty-input="${id}" aria-label="Quantity">
        <button type="button" class="cart-qty__btn" data-qty-step="1" data-id="${id}" aria-label="Increase quantity" ${atMax ? "disabled" : ""}>+</button>
      </div>

      <p class="cart-item__total" aria-label="Line total">${formatPrice(price * quantity)}</p>
    </li>
  `;
}

function renderSummary(cart) {
  const itemCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const total = getCartTotal();
  const saving = cart.reduce((sum, item) => {
    const oldPrice = Number(item.oldPrice);
    const price = Number(item.price);
    return Number.isFinite(oldPrice) && oldPrice > price
      ? sum + (oldPrice - price) * item.quantity
      : sum;
  }, 0);

  countLabel.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  summaryItems.textContent = itemCount;
  summarySubtotal.textContent = formatPrice(total);
  summaryTotal.textContent = formatPrice(total);
  summarySavingRow.hidden = saving <= 0;
  summarySaving.textContent = `− ${formatPrice(saving)}`;
}

function renderCart() {
  const cart = getCart();
  const isEmpty = cart.length === 0;

  layout.hidden = isEmpty;
  emptyState.hidden = !isEmpty;

  if (isEmpty) {
    list.innerHTML = "";
    countLabel.textContent = "0 items";
    return;
  }

  list.innerHTML = cart.map(renderCartItem).join("");
  renderSummary(cart);
}

/* ---------- Actions ---------- */

function setQuantity(productId, quantity) {
  try {
    const before = getCart().length;
    const cart = updateCartQuantity(productId, quantity);
    if (cart.length < before) {
      showToast("Product removed from your bag", "success");
    }
  } catch (error) {
    showToast(error.message || "Quantity could not be updated", "error");
  }
  renderCart();
}

function findItem(productId) {
  return getCart().find(item => String(getProductId(item)) === String(productId));
}

list.addEventListener("click", async event => {
  const stepButton = event.target.closest("[data-qty-step]");
  const removeButton = event.target.closest("[data-remove]");
  const wishlistButton = event.target.closest("[data-move-wishlist]");

  if (stepButton) {
    const item = findItem(stepButton.dataset.id);
    if (!item) return;
    setQuantity(getProductId(item), item.quantity + Number(stepButton.dataset.qtyStep));
    return;
  }

  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
    showToast("Product removed from your bag", "success");
    renderCart();
    return;
  }

  if (wishlistButton) {
    const productId = wishlistButton.dataset.moveWishlist;
    wishlistButton.disabled = true;
    try {
      await addToWishlist(productId);
      removeFromCart(productId);
      showToast("Moved to your wishlist", "success");
    } catch (error) {
      wishlistButton.disabled = false;
      showToast(error.message || "Could not move this product", "error");
    }
    renderCart();
  }
});

/* Typed quantities are applied when the field is committed (blur or Enter). */
list.addEventListener("change", event => {
  const input = event.target.closest("[data-qty-input]");
  if (!input) return;
  const value = input.value.trim();
  if (value === "") {
    renderCart();
    return;
  }
  setQuantity(input.dataset.qtyInput, Number(value));
});

list.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.matches("[data-qty-input]")) {
    event.target.blur();
  }
});

clearButton.addEventListener("click", () => {
  openModal({
    title: "Clear your bag?",
    message: "All products will be removed from your bag. This can't be undone.",
    onConfirm() {
      clearCart();
      showToast("Your bag is now empty", "success");
      renderCart();
    }
  });
});

/* Keep the page in sync if the cart changes in another tab. */
window.addEventListener("storage", event => {
  if (event.key === null || event.key === "glow_beauty_cart" || event.key === "glow_beauty_wishlist") {
    renderCart();
  }
});

renderCart();
syncCartWithServer().then(result => {
  if (!result.changed) return;
  renderCart();
  if (result.removed > 0) {
    showToast("Some products are no longer available and were removed from your bag", "error");
  } else {
    showToast("Your bag was updated with the latest prices and stock", "success");
  }
});
