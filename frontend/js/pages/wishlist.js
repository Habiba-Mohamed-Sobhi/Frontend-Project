/* Person 4 — Wishlist page.
   Wishlist and cart data live in Person 9's wishlist.api.js / cart.api.js (localStorage);
   this file only renders them and wires the user actions. */

import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { openModal } from "../components/modal.js";
import {
  getWishlist,
  removeFromWishlist,
  clearWishlist,
  syncWishlistWithServer
} from "../api/wishlist.api.js";
import { addToCart, getCart } from "../api/cart.api.js";

/* Shared layout */
const navbarContainer = document.getElementById("navbar");
renderNavbar(navbarContainer, "../");
renderFooter(document.getElementById("footer"), "../");
navbarContainer
  ?.querySelector('.navbar-actions a[href$="pages/wishlist.html"]')
  ?.setAttribute("aria-current", "page");

/* DOM references */
const grid = document.getElementById("wishlist-grid");
const countLabel = document.getElementById("wishlist-count");
const toolbar = document.getElementById("wishlist-toolbar");
const emptyState = document.getElementById("wishlist-empty");
const moveAllButton = document.getElementById("wishlist-move-all");
const clearButton = document.getElementById("wishlist-clear");

/* Same price format as the Shop and Product pages. */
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

function renderStars(rating) {
  const full = Math.round(Math.max(0, Math.min(5, Number(rating) || 0)));
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function getProductId(product) {
  return product._id ?? product.id;
}

function quantityInCart(productId) {
  const item = getCart().find(entry => String(getProductId(entry)) === String(productId));
  return item ? item.quantity : 0;
}

/* ---------- Rendering ---------- */

function renderWishlistCard(product) {
  const rawId = getProductId(product);
  const id = escapeHTML(rawId);
  const name = escapeHTML(product.name || "Beauty essential");
  const category = escapeHTML(product.categoryName || product.category || "Beauty");
  const link = `product.html?id=${encodeURIComponent(rawId)}`;
  const inStock = Number(product.stock) > 0;
  const rating = Number(product.rating) || 0;
  const reviews = Number(product.reviewsCount) || 0;
  const oldPrice = Number(product.oldPrice);
  const hasDiscount = Number.isFinite(oldPrice) && oldPrice > Number(product.price);
  const inCart = quantityInCart(rawId);

  return `
    <li class="wishlist-card" data-wishlist-card="${id}">
      <div class="wishlist-card__visual">
        <a href="${link}" aria-label="View ${name} details">
          <img class="wishlist-card__image" src="../${escapeHTML(product.image || "")}" alt="${name}" loading="lazy" width="600" height="700">
        </a>
        <button class="wishlist-card__remove" type="button" data-remove="${id}" aria-label="Remove ${name} from wishlist">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.9a5.4 5.4 0 0 0-7.6 0L12 6.1l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.3 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"></path></svg>
        </button>
      </div>
      <div class="wishlist-card__body">
        <p class="wishlist-card__category">${category}</p>
        <h3 class="wishlist-card__name"><a href="${link}">${name}</a></h3>
        <div class="wishlist-card__rating" aria-label="Rated ${rating.toFixed(1)} out of 5">
          <span class="wishlist-card__stars" aria-hidden="true">${renderStars(rating)}</span>
          <span>${rating.toFixed(1)} (${reviews})</span>
        </div>
        <div class="wishlist-card__price-row">
          <span class="wishlist-card__price">${formatPrice(product.price)}</span>
          ${hasDiscount ? `<span class="wishlist-card__old-price">${formatPrice(oldPrice)}</span>` : ""}
          <span class="wishlist-card__stock ${inStock ? "" : "wishlist-card__stock--out"}">${inStock ? "In stock" : "Out of stock"}</span>
        </div>
        ${inCart ? `<p class="wishlist-card__in-cart">${inCart} already in your bag</p>` : ""}
        <button class="btn btn-primary wishlist-card__move" type="button" data-move-cart="${id}" ${inStock ? "" : "disabled"}>
          ${inStock ? "Move to bag" : "Sold out"}
        </button>
        <button class="wishlist-link wishlist-link--danger wishlist-card__remove-text" type="button" data-remove="${id}">Remove</button>
      </div>
    </li>
  `;
}

function renderWishlist() {
  const wishlist = getWishlist();
  const isEmpty = wishlist.length === 0;
  const movableCount = wishlist.filter(product => Number(product.stock) > 0).length;

  grid.hidden = isEmpty;
  toolbar.hidden = isEmpty;
  emptyState.hidden = !isEmpty;
  countLabel.textContent = `${wishlist.length} ${wishlist.length === 1 ? "product" : "products"}`;
  moveAllButton.disabled = movableCount === 0;

  grid.innerHTML = isEmpty ? "" : wishlist.map(renderWishlistCard).join("");
}

/* ---------- Actions ---------- */

/* Move one product: add to cart first, and only remove from wishlist if that worked. */
async function moveToCart(productId) {
  await addToCart(productId);
  removeFromWishlist(productId);
}

grid.addEventListener("click", async event => {
  const removeButton = event.target.closest("[data-remove]");
  const moveButton = event.target.closest("[data-move-cart]");

  if (removeButton) {
    removeFromWishlist(removeButton.dataset.remove);
    showToast("Removed from wishlist", "success");
    renderWishlist();
    return;
  }

  if (moveButton) {
    moveButton.disabled = true;
    moveButton.textContent = "Moving…";
    try {
      await moveToCart(moveButton.dataset.moveCart);
      showToast("Moved to your bag", "success");
    } catch (error) {
      showToast(error.message || "Could not move this product to your bag", "error");
    }
    renderWishlist();
  }
});

moveAllButton.addEventListener("click", async () => {
  const products = getWishlist().filter(product => Number(product.stock) > 0);
  if (products.length === 0) return;

  moveAllButton.disabled = true;
  moveAllButton.textContent = "Moving…";

  let moved = 0;
  let failed = 0;
  for (const product of products) {
    try {
      await moveToCart(getProductId(product));
      moved += 1;
    } catch (_) {
      failed += 1;
    }
  }

  moveAllButton.textContent = "Move all to bag";
  if (moved > 0) {
    showToast(`${moved} ${moved === 1 ? "product" : "products"} moved to your bag`, "success");
  }
  if (failed > 0) {
    showToast(`${failed} ${failed === 1 ? "product" : "products"} could not be moved (not enough stock)`, "error");
  }
  renderWishlist();
});

clearButton.addEventListener("click", () => {
  openModal({
    title: "Clear your wishlist?",
    message: "All saved products will be removed from your wishlist.",
    onConfirm() {
      clearWishlist();
      showToast("Wishlist cleared", "success");
      renderWishlist();
    }
  });
});

/* Keep the page in sync if the wishlist or cart changes in another tab. */
window.addEventListener("storage", event => {
  if (event.key === null || event.key === "glow_beauty_wishlist" || event.key === "glow_beauty_cart") {
    renderWishlist();
  }
});

renderWishlist();
syncWishlistWithServer().then(result => {
  if (!result.changed) return;
  renderWishlist();
  if (result.removed > 0) showToast("Some products are no longer available and were removed from your wishlist", "error");
});
