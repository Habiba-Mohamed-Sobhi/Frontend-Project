
import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { getProductById, getProductsByCategory } from "../api/products.api.js";
import { addToCart, updateCartQuantity, getCart } from "../api/cart.api.js";
import {
  addToWishlist,
  removeFromWishlist,
  isInWishlist
} from "../api/wishlist.api.js";

/* Shared layout */
const navbarContainer = document.getElementById("navbar");
renderNavbar(navbarContainer, "../");
renderFooter(document.getElementById("footer"), "../");

navbarContainer
  ?.querySelector('.navbar-links a[href$="pages/shop.html"]')
  ?.setAttribute("aria-current", "page");

const root = document.getElementById("product-root");

const moneyFormatter = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0
});

/* ---------- Helpers ---------- */

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price)
    ? moneyFormatter.format(price)
    : "Price unavailable";
}

function renderStars(rating) {
  const full = Math.round(
    Math.max(0, Math.min(5, Number(rating) || 0))
  );

  return "★".repeat(full) + "☆".repeat(5 - full);
}

// Get MongoDB _id, or old id if available
function getProductId(product) {
  return product._id ?? product.id;
}

function quantityInCart(productId) {
  const item = getCart().find(
    entry => String(getProductId(entry)) === String(productId)
  );

  return item ? item.quantity : 0;
}

/* ---------- Rendering ---------- */

function renderNotFound() {
  document.title = "Product not found | Glow Beauty";

  root.innerHTML = `
    <section class="product-state product-state--empty">
      <h1>Product not found</h1>
      <p>We couldn't find the product you're looking for.</p>
      <a class="btn btn-primary" href="shop.html">Back to shop</a>
    </section>`;
}

function renderProduct(product) {
  const productId = getProductId(product);
  const name = escapeHTML(product.name);
  const images = [product.image];

  const hasDiscount = Number(product.oldPrice) > Number(product.price);

  const discount = hasDiscount
    ? Math.round(
        (1 - Number(product.price) / Number(product.oldPrice)) * 100
      )
    : 0;

  const inStock = Number(product.stock) > 0;
  const rating = Number(product.rating) || 0;
  const wished = isInWishlist(productId);

  document.title = `${product.name} | Glow Beauty`;

  root.innerHTML = `
    <nav class="product-breadcrumb" aria-label="Breadcrumb">
      <a href="../index.html">Home</a><span>/</span>
      <a href="shop.html">Shop</a><span>/</span>
      <a href="shop.html">${escapeHTML(product.categoryName || product.category)}</a><span>/</span>
      <span aria-current="page">${name}</span>
    </nav>

    <section class="product-detail">
      <div class="product-gallery">
        <div class="product-gallery__main">
          <img id="product-main-image" src="../${escapeHTML(images[0])}" alt="${name}">
          ${hasDiscount ? `<span class="product-badge">-${discount}%</span>` : ""}
        </div>

        ${images.length > 1 ? `
        <div class="product-gallery__thumbs" role="list">
          ${images.map((src, index) => `
            <button type="button"
              class="product-gallery__thumb ${index === 0 ? "is-active" : ""}"
              data-src="../${escapeHTML(src)}"
              aria-label="Show image ${index + 1} of ${images.length}">
              <img src="../${escapeHTML(src)}" alt="" loading="lazy">
            </button>`).join("")}
        </div>` : ""}
      </div>

      <div class="product-info">
        <p class="product-info__category">
          ${escapeHTML(product.categoryName || product.category)} · ${escapeHTML(product.brand || "")}
        </p>

        <h1 class="product-info__name">${name}</h1>

        <div class="product-info__rating" aria-label="Rated ${rating.toFixed(1)} out of 5">
          <span class="product-info__stars" aria-hidden="true">${renderStars(rating)}</span>
          <span>${rating.toFixed(1)} (${Number(product.reviewsCount) || 0} reviews)</span>
        </div>

        <div class="product-info__price-row">
          <span class="product-info__price">${formatPrice(product.price)}</span>
          ${hasDiscount
            ? `<span class="product-info__old-price">${formatPrice(product.oldPrice)}</span>`
            : ""}
        </div>

        <p class="product-info__stock ${inStock ? "" : "product-info__stock--out"}"
          id="product-stock"></p>

        <p class="product-info__description">
          ${escapeHTML(product.description)}
        </p>

        <div class="product-buy">
          <div class="product-qty" role="group" aria-label="Quantity">
            <button type="button" class="product-qty__btn"
              id="qty-minus" aria-label="Decrease quantity">−</button>

            <input type="number" id="qty-input"
              class="product-qty__input" value="1" min="1"
              inputmode="numeric" aria-label="Quantity">

            <button type="button" class="product-qty__btn"
              id="qty-plus" aria-label="Increase quantity">+</button>
          </div>

          <button type="button"
            class="btn btn-primary product-buy__add"
            id="add-to-cart"></button>

          <button type="button"
            class="btn btn-outline product-buy__wish"
            id="wishlist-btn"
            aria-pressed="${wished}"></button>
        </div>

        <p class="product-info__hint" id="qty-hint" hidden></p>
      </div>
    </section>

    <section class="product-related" id="related-section" hidden>
      <h2>You may also like</h2>
      <div class="product-related__grid" id="related-grid"></div>
    </section>`;

  setupGallery();
  setupPurchase(product);
  loadRelated(product);
}

/* ---------- Gallery ---------- */

function setupGallery() {
  const mainImage = document.getElementById("product-main-image");

  document.querySelectorAll(".product-gallery__thumb").forEach(thumb => {
    thumb.addEventListener("click", () => {
      mainImage.src = thumb.dataset.src;

      document.querySelectorAll(".product-gallery__thumb").forEach(t => {
        t.classList.remove("is-active");
      });

      thumb.classList.add("is-active");
    });
  });
}

/* ---------- Quantity, cart, wishlist ---------- */

function setupPurchase(product) {
  const productId = getProductId(product);

  const qtyInput = document.getElementById("qty-input");
  const minus = document.getElementById("qty-minus");
  const plus = document.getElementById("qty-plus");
  const addButton = document.getElementById("add-to-cart");
  const wishButton = document.getElementById("wishlist-btn");
  const stockLabel = document.getElementById("product-stock");
  const hint = document.getElementById("qty-hint");

  const stock = Number(product.stock) || 0;

  const available = () => Math.max(
    0,
    stock - quantityInCart(productId)
  );

  const clamp = value => Math.max(
    1,
    Math.min(
      available() || 1,
      Math.floor(Number(value)) || 1
    )
  );

  function refresh() {
    const left = available();
    const inBag = quantityInCart(productId);

    stockLabel.textContent = stock > 0
      ? `In stock (${stock} available)`
      : "Out of stock";

    qtyInput.max = String(left || 1);
    qtyInput.value = String(clamp(qtyInput.value));

    const canBuy = left > 0;

    qtyInput.disabled = minus.disabled = plus.disabled = !canBuy;
    addButton.disabled = !canBuy;

    addButton.textContent = stock === 0
      ? "Sold out"
      : canBuy
        ? "Add to bag"
        : "Maximum in bag";

    hint.hidden = inBag === 0;
    hint.textContent = inBag
      ? `You already have ${inBag} in your bag.`
      : "";

    const wished = isInWishlist(productId);

    wishButton.setAttribute("aria-pressed", String(wished));
    wishButton.textContent = wished
      ? "♥ In wishlist"
      : "♡ Add to wishlist";
  }

  minus.addEventListener("click", () => {
    qtyInput.value = clamp(Number(qtyInput.value) - 1);
  });

  plus.addEventListener("click", () => {
    qtyInput.value = clamp(Number(qtyInput.value) + 1);
  });

  qtyInput.addEventListener("change", () => {
    qtyInput.value = clamp(qtyInput.value);
  });

  addButton.addEventListener("click", async () => {
    const qty = clamp(qtyInput.value);
    const current = quantityInCart(productId);
    const target = current + qty;

    addButton.disabled = true;
    addButton.textContent = "Adding…";

    try {
      if (target > stock) {
        throw new Error("Not enough stock available");
      }

      await addToCart(productId);

      if (target > current + 1) {
        updateCartQuantity(productId, target);
      }

      showToast(
        `${qty} × ${product.name} added to your bag`,
        "success"
      );

      qtyInput.value = "1";

    } catch (error) {
      showToast(
        error.message || "Could not add this product to your bag",
        "error"
      );
    }

    refresh();
  });

  wishButton.addEventListener("click", async () => {
    wishButton.disabled = true;

    try {
      if (isInWishlist(productId)) {
        removeFromWishlist(productId);
        showToast("Removed from wishlist", "success");
      } else {
        await addToWishlist(productId);
        showToast("Added to wishlist", "success");
      }

    } catch (error) {
      showToast(
        error.message || "Wishlist could not be updated",
        "error"
      );
    }

    wishButton.disabled = false;
    refresh();
  });

  refresh();
}

/* ---------- Related products ---------- */

async function loadRelated(product) {
  const sameCategory = await getProductsByCategory(product.category);

  const currentProductId = getProductId(product);

  const related = sameCategory
    .filter(item => String(getProductId(item)) !== String(currentProductId))
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 4);

  if (!related.length) return;

  document.getElementById("related-grid").innerHTML = related.map(item => {
    const itemId = getProductId(item);
    const link = `product.html?id=${encodeURIComponent(itemId)}`;

    return `
      <article class="product-related__card">
        <a href="${link}" class="product-related__image"
          aria-label="View ${escapeHTML(item.name)}">
          <img src="../${escapeHTML(item.image)}"
            alt="${escapeHTML(item.name)}" loading="lazy">
        </a>

        <div class="product-related__body">
          <h3 class="product-related__title">
            <a href="${link}">${escapeHTML(item.name)}</a>
          </h3>

          <span class="product-related__price">
            ${formatPrice(item.price)}
          </span>
        </div>
      </article>`;
  }).join("");

  document.getElementById("related-section").hidden = false;
}

/* ---------- Init ---------- */


async function init() {
  const id = new URLSearchParams(window.location.search).get("id");

  // Check if ID is missing or not a valid MongoDB ObjectId
  if (!id || !/^[a-fA-F0-9]{24}$/.test(id)) {
    return renderNotFound();
  }

  try {
    const product = await getProductById(id);

    if (!product) {
      return renderNotFound();
    }

    renderProduct(product);

  } catch (error) {
    console.error("Product loading error:", error);

    renderNotFound();
  }
}

init();

