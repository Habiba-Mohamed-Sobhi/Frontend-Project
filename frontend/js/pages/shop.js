import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { getAllProducts } from "../api/products.api.js";
import { addToCart } from "../api/cart.api.js";
import {
  addToWishlist,
  isInWishlist,
  removeFromWishlist
} from "../api/wishlist.api.js";

/* Shared layout */
const navbarContainer = document.getElementById("navbar");
renderNavbar(navbarContainer, "../");
renderFooter(document.getElementById("footer"), "../");
navbarContainer
  ?.querySelector('.navbar-links a[href$="pages/shop.html"]')
  ?.setAttribute("aria-current", "page");

/* DOM references */
const productGrid = document.getElementById("shop-product-grid");
const resultsCount = document.getElementById("shop-results-count");
const searchInput = document.getElementById("shop-search-input");
const categoryFilter = document.getElementById("shop-category-filter");
const priceFilter = document.getElementById("shop-price-filter");
const sortSelect = document.getElementById("shop-sort");
const activeFilters = document.getElementById("shop-active-filters");
const emptyState = document.getElementById("shop-empty-state");
const clearFiltersButton = document.getElementById("shop-clear-filters");
const emptyResetButton = document.getElementById("shop-empty-reset");

const CURRENCY = "EGP";
const state = {
  products: [],
  search: "",
  category: "all",
  maxPrice: "all",
  sort: "featured"
};

const moneyFormatter = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0
});

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function getProductId(product) {
  return product._id ?? product.id;
}

function formatPrice(value) {
  const numericPrice = Number(value);
  return Number.isFinite(numericPrice) ? moneyFormatter.format(numericPrice) : "Price unavailable";
}

function getProductLabel(product) {
  if (product.isNewArrival ?? product.isNew) return "New";
  if (product.isBestSeller) return "Best seller";
  if (product.oldPrice && Number(product.oldPrice) > Number(product.price)) return "Special price";
  return "";
}

function renderStars(rating) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
  const fullStars = Math.round(safeRating);
  return `${"★".repeat(fullStars)}${"☆".repeat(5 - fullStars)}`;
}

function renderProductCard(product) {
  const rawId = getProductId(product);
  const id = escapeHTML(rawId);
  const name = escapeHTML(product.name || "Beauty essential");
  const categoryName = escapeHTML(product.categoryName || product.category || "Beauty");
  const image = escapeHTML(product.image || "");
  const label = getProductLabel(product);
  const inWishlist = isInWishlist(rawId);
  const inStock = Number(product.stock) > 0;
  const rating = Number(product.rating) || 0;
  const reviews = Number(product.reviewsCount) || 0;
  const oldPrice = Number(product.oldPrice);

  return `
    <article class="shop-product-card" data-product-card="${id}">
      <div class="shop-product-card__visual">
        <a href="product.html?id=${encodeURIComponent(rawId)}" aria-label="View ${name} details">
          <img class="shop-product-card__image" src="../${image}" alt="${name}" loading="lazy" width="600" height="700">
        </a>
        ${label ? `<span class="shop-product-card__badge">${escapeHTML(label)}</span>` : ""}
        <button class="shop-product-card__wishlist" type="button" data-wishlist="${id}" aria-label="${inWishlist ? "Remove" : "Add"} ${name} ${inWishlist ? "from" : "to"} wishlist" aria-pressed="${inWishlist}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.9a5.4 5.4 0 0 0-7.6 0L12 6.1l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.3 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"></path></svg>
        </button>
      </div>
      <div class="shop-product-card__body">
        <p class="shop-product-card__category">${categoryName}</p>
        <h3 class="shop-product-card__name"><a href="product.html?id=${encodeURIComponent(rawId)}">${name}</a></h3>
        <div class="shop-product-card__rating" aria-label="Rated ${rating.toFixed(1)} out of 5">
          <span class="shop-product-card__stars" aria-hidden="true">${renderStars(rating)}</span>
          <span>${rating.toFixed(1)} (${reviews})</span>
        </div>
        <div class="shop-product-card__price-row">
          <span class="shop-product-card__price">${formatPrice(product.price)}</span>
          ${Number.isFinite(oldPrice) && oldPrice > Number(product.price) ? `<span class="shop-product-card__old-price">${formatPrice(oldPrice)}</span>` : ""}
          <span class="shop-product-card__stock ${inStock ? "" : "shop-product-card__stock--out"}">${inStock ? "In stock" : "Out of stock"}</span>
        </div>
        <button class="btn btn-primary shop-product-card__add" type="button" data-add-cart="${id}" ${inStock ? "" : "disabled"}>
          ${inStock ? "Add to bag" : "Sold out"}
        </button>
      </div>
    </article>
  `;
}

function getVisibleProducts() {
  let visible = [...state.products];
  const query = state.search.trim().toLocaleLowerCase();

  if (query) {
    visible = visible.filter(product => [product.name, product.brand, product.categoryName, product.description]
      .some(value => String(value || "").toLocaleLowerCase().includes(query)));
  }

  if (state.category !== "all") {
    visible = visible.filter(product => String(product.category).toLowerCase() === state.category);
  }

  if (state.maxPrice !== "all") {
    visible = visible.filter(product => Number(product.price) <= Number(state.maxPrice));
  }

  switch (state.sort) {
    case "newest":
      visible.sort(
        (a, b) =>
          Number(Boolean(b.isNewArrival ?? b.isNew)) - Number(Boolean(a.isNewArrival ?? a.isNew)) ||
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      break;
    case "price-asc":
      visible.sort((a, b) => Number(a.price) - Number(b.price));
      break;
    case "price-desc":
      visible.sort((a, b) => Number(b.price) - Number(a.price));
      break;
    case "rating":
      visible.sort((a, b) => Number(b.rating) - Number(a.rating) || Number(b.reviewsCount) - Number(a.reviewsCount));
      break;
    case "name":
      visible.sort((a, b) => String(a.name).localeCompare(String(b.name)));
      break;
    default:
      visible.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
  }

  return visible;
}

function updateFilterUI() {
  const hasFilters = Boolean(state.search || state.category !== "all" || state.maxPrice !== "all");
  activeFilters.hidden = !hasFilters;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  resultsCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "product" : "products"}`;
  updateFilterUI();

  productGrid.setAttribute("aria-busy", "false");
  emptyState.hidden = visibleProducts.length !== 0;
  productGrid.hidden = visibleProducts.length === 0;

  if (visibleProducts.length) {
    productGrid.innerHTML = visibleProducts.map(renderProductCard).join("");
  } else {
    productGrid.innerHTML = "";
  }
}

function populateCategories(products) {
  const categories = new Map();
  products.forEach(product => {
    if (product.category) {
      categories.set(String(product.category).toLowerCase(), product.categoryName || product.category);
    }
  });

  [...categories.entries()]
    .sort((a, b) => String(a[1]).localeCompare(String(b[1])))
    .forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      categoryFilter.append(option);
    });
}

function resetFilters() {
  state.search = "";
  state.category = "all";
  state.maxPrice = "all";
  state.sort = "featured";
  searchInput.value = "";
  categoryFilter.value = "all";
  priceFilter.value = "all";
  sortSelect.value = "featured";
  renderProducts();
}

/* Search, filters and sorting */
searchInput.addEventListener("input", () => {
  state.search = searchInput.value;
  renderProducts();
});

categoryFilter.addEventListener("change", () => {
  state.category = categoryFilter.value;
  renderProducts();
});

priceFilter.addEventListener("change", () => {
  state.maxPrice = priceFilter.value;
  renderProducts();
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  renderProducts();
});

clearFiltersButton.addEventListener("click", resetFilters);
emptyResetButton.addEventListener("click", resetFilters);

/* Keyboard shortcut: press / to focus search, unless typing in a field. */
document.addEventListener("keydown", event => {
  const target = event.target;
  const isTyping = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
  if (event.key === "/" && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    state.search = "";
    renderProducts();
    searchInput.blur();
  }
});

/* Cart and wishlist actions use Person 9's shared APIs. */
productGrid.addEventListener("click", async event => {
  const cartButton = event.target.closest("[data-add-cart]");
  const wishlistButton = event.target.closest("[data-wishlist]");

  if (cartButton) {
    const productId = cartButton.dataset.addCart;
    const originalText = cartButton.textContent;
    cartButton.disabled = true;
    cartButton.textContent = "Adding…";

    try {
      await addToCart(productId);
      cartButton.textContent = "Added to bag ✓";
      cartButton.classList.add("is-added");
      showToast("Product added to your bag", "success");
      window.setTimeout(() => {
        if (cartButton.isConnected) {
          cartButton.textContent = originalText;
          cartButton.classList.remove("is-added");
          cartButton.disabled = false;
        }
      }, 1300);
    } catch (error) {
      cartButton.textContent = originalText;
      cartButton.disabled = false;
      showToast(error.message || "Could not add this product to your bag", "error");
    }
    return;
  }

  if (wishlistButton) {
    const productId = wishlistButton.dataset.wishlist;
    const wasInWishlist = wishlistButton.getAttribute("aria-pressed") === "true";
    wishlistButton.disabled = true;

    try {
      if (wasInWishlist) {
        removeFromWishlist(productId);
        wishlistButton.setAttribute("aria-pressed", "false");
        wishlistButton.setAttribute("aria-label", `Add product ${productId} to wishlist`);
        showToast("Removed from wishlist", "success");
      } else {
        await addToWishlist(productId);
        wishlistButton.setAttribute("aria-pressed", "true");
        wishlistButton.setAttribute("aria-label", `Remove product ${productId} from wishlist`);
        showToast("Added to wishlist", "success");
      }
    } catch (error) {
      showToast(error.message || "Wishlist could not be updated", "error");
    } finally {
      wishlistButton.disabled = false;
    }
  }
});

/* Load products once; filtering and sorting operate on this in-memory copy. */
async function initialiseShop() {
  try {
    state.products = await getAllProducts();
    if (!Array.isArray(state.products) || state.products.length === 0) {
      throw new Error("No products are available right now.");
    }
    populateCategories(state.products);
    const urlCategory = new URLSearchParams(window.location.search).get("category")?.trim().toLowerCase();
    if (urlCategory && [...categoryFilter.options].some(opt => opt.value === urlCategory)) {
      state.category = urlCategory;
      categoryFilter.value = urlCategory;
    }
    renderProducts();
  } catch (error) {
    productGrid.setAttribute("aria-busy", "false");
    resultsCount.textContent = "Products unavailable";
    productGrid.innerHTML = `<p class="shop-error" role="alert">${escapeHTML(error.message || "We could not load the products. Please refresh the page.")}</p>`;
  }
}

initialiseShop();
