import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { apiRequest } from "../api/config.js";
import { isAdmin, getToken } from "../api/auth.api.js";

if (!isAdmin()) window.location.href = "login.html";
renderNavbar(document.getElementById("navbar"), "../");
renderFooter(document.getElementById("footer"), "../");

// ==========================================
// Constants and DOM references
// ==========================================

const CURRENCY = "EGP";
const LOW_STOCK_LIMIT = 5;

const CATEGORY_NAMES = {
    skincare: "Skincare",
    makeup: "Makeup",
    haircare: "Haircare",
    bodycare: "Bodycare"
};

const els = {
    summary: document.getElementById("admin-summary"),
    addButton: document.getElementById("admin-add"),
    search: document.getElementById("admin-search"),
    category: document.getElementById("admin-category"),
    sort: document.getElementById("admin-sort"),
    state: document.getElementById("admin-state"),
    tableWrap: document.getElementById("admin-table-wrap"),
    rows: document.getElementById("admin-rows"),
    productDialog: document.getElementById("product-dialog"),
    productTitle: document.getElementById("product-dialog-title"),
    form: document.getElementById("product-form"),
    submit: document.getElementById("product-submit"),
    imagePreview: document.getElementById("pf-image-preview"),
    deleteDialog: document.getElementById("delete-dialog"),
    deleteText: document.getElementById("delete-dialog-text"),
    deleteConfirm: document.getElementById("delete-confirm")
};

const state = {
    products: [],
    search: "",
    category: "",
    sort: "newest"
};

let lastFocused = null;
let pendingDelete = null;

// ==========================================
// API (CRUD)
// ==========================================

async function fetchProducts() {
    const response = await apiRequest("/products");

    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.products)) return response.products;
    if (Array.isArray(response?.data)) return response.data;

    throw new Error("The server returned products in an unexpected format.");
}

const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

const createProduct = body => apiRequest("/products", { method: "POST", body, headers: authHeaders() });
const updateProduct = (id, body) => apiRequest(`/products/${encodeURIComponent(id)}`, { method: "PUT", body, headers: authHeaders() });
const deleteProduct = id => apiRequest(`/products/${encodeURIComponent(id)}`, { method: "DELETE", headers: authHeaders() });

// ==========================================
// Helpers
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function formatPrice(value) {
    return `${Number(value).toFixed(2)} ${CURRENCY}`;
}

// Image paths in the database are relative to the frontend folder
// (assets/images/...), so pages inside /pages need a "../" prefix.
function imageSrc(path) {
    const value = String(path ?? "").trim();
    if (!value) return "";
    if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
    return `../${value.replace(/^\/+/, "")}`;
}

function slugify(text) {
    return String(text).toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function stockInfo(stock) {
    const count = Number(stock) || 0;
    if (count <= 0) return { label: "Out of stock", className: "admin-pill--out" };
    if (count <= LOW_STOCK_LIMIT) return { label: `${count} left`, className: "admin-pill--low" };
    return { label: `${count} in stock`, className: "admin-pill--ok" };
}

// ==========================================
// Loading, errors and rendering
// ==========================================

function showState(kind, title, text, withRetry = false) {
    els.tableWrap.hidden = true;
    els.state.hidden = false;
    els.state.className = `admin-state${kind === "error" ? " admin-state--error" : ""}`;
    els.state.innerHTML = `
        <h2 class="admin-state__title">${escapeHTML(title)}</h2>
        <p class="admin-state__text">${escapeHTML(text)}</p>
        ${withRetry ? '<button class="btn btn-outline" type="button" data-retry>Try again</button>' : ""}
    `;
}

async function loadProducts() {
    showState("loading", "Loading products", "Getting the latest list from the server.");
    els.summary.textContent = "Loading products…";

    try {
        state.products = await fetchProducts();
        render();
    } catch (error) {
        els.summary.textContent = "Products could not be loaded.";
        showState("error", "Could not load products", error.message, true);
    }
}

function getVisibleProducts() {
    const query = state.search.trim().toLowerCase();

    let list = state.products.filter(product => {
        if (state.category && product.category !== state.category) return false;
        if (!query) return true;
        return [product.name, product.brand, product.description]
            .some(field => String(field ?? "").toLowerCase().includes(query));
    });

    const byName = (a, b) => String(a.name).localeCompare(String(b.name));

    switch (state.sort) {
        case "name":
            list = [...list].sort(byName);
            break;
        case "price-asc":
            list = [...list].sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            list = [...list].sort((a, b) => b.price - a.price);
            break;
        case "stock-asc":
            list = [...list].sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));
            break;
        default:
            list = [...list].sort((a, b) =>
                new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return list;
}

function renderSummary(visibleCount) {
    const total = state.products.length;
    const outOfStock = state.products.filter(p => (Number(p.stock) || 0) <= 0).length;

    let text = `${total} ${total === 1 ? "product" : "products"}`;
    if (visibleCount !== total) text = `Showing ${visibleCount} of ${total} products`;
    if (outOfStock) text += `, ${outOfStock} out of stock`;

    els.summary.textContent = text;
}

function rowTemplate(product) {
    const id = escapeHTML(product._id);
    const name = escapeHTML(product.name);
    const stock = stockInfo(product.stock);
    const hasOldPrice = Number(product.oldPrice) > Number(product.price);

    const labels = [
        product.isFeatured ? "Featured" : "",
        product.isBestSeller ? "Best seller" : "",
        product.isNewArrival ? "New" : ""
    ].filter(Boolean);

    return `
        <tr>
            <td data-label="Product">
                <div class="admin-product">
                    <img class="admin-thumb" src="${escapeHTML(imageSrc(product.image))}" alt="" loading="lazy" width="52" height="60">
                    <div>
                        <span class="admin-product__name">${name}</span>
                        <span class="admin-product__meta">${escapeHTML(product.brand || "")}${product.rating ? ` · Rated ${Number(product.rating).toFixed(1)}` : ""}</span>
                    </div>
                </div>
            </td>
            <td data-label="Category">${escapeHTML(CATEGORY_NAMES[product.category] || product.category || "")}</td>
            <td data-label="Price" class="admin-price">
                ${formatPrice(product.price)}
                ${hasOldPrice ? `<s>${formatPrice(product.oldPrice)}</s>` : ""}
            </td>
            <td data-label="Stock"><span class="admin-pill ${stock.className}">${stock.label}</span></td>
            <td data-label="Labels">
                <div class="admin-tags">
                    ${labels.length
                        ? labels.map(label => `<span class="admin-pill">${label}</span>`).join("")
                        : '<span class="text-muted">None</span>'}
                </div>
            </td>
            <td>
                <div class="admin-actions">
                    <button class="btn btn-outline" type="button" data-edit="${id}" aria-label="Edit ${name}">Edit</button>
                    <button class="btn btn-danger-outline" type="button" data-delete="${id}" aria-label="Delete ${name}">Delete</button>
                </div>
            </td>
        </tr>
    `;
}

function render() {
    const visible = getVisibleProducts();
    renderSummary(visible.length);

    if (!state.products.length) {
        showState("empty", "No products yet", "Add your first product to start selling.");
        els.state.insertAdjacentHTML("beforeend", '<button class="btn btn-primary" type="button" data-add>Add product</button>');
        return;
    }

    if (!visible.length) {
        showState("empty", "No matching products", "Try a different search or choose another category.");
        return;
    }

    els.state.hidden = true;
    els.tableWrap.hidden = false;
    els.rows.innerHTML = visible.map(rowTemplate).join("");
}

// ==========================================
// Dialog helpers (focus, Escape, scroll lock)
// ==========================================

function openDialog(dialog, focusTarget) {
    lastFocused = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add("has-dialog");
    (focusTarget || dialog.querySelector("input, select, textarea, button"))?.focus();
}

function closeDialog(dialog) {
    dialog.hidden = true;
    if (els.productDialog.hidden && els.deleteDialog.hidden) {
        document.body.classList.remove("has-dialog");
    }
    lastFocused?.focus?.();
}

function closeAllDialogs() {
    [els.productDialog, els.deleteDialog].forEach(dialog => {
        if (!dialog.hidden) closeDialog(dialog);
    });
    pendingDelete = null;
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeAllDialogs();

    // Keep Tab inside the open dialog
    if (event.key === "Tab") {
        const open = [els.productDialog, els.deleteDialog].find(d => !d.hidden);
        if (!open) return;

        const focusable = [...open.querySelectorAll("input:not([type=hidden]), select, textarea, button")]
            .filter(el => !el.disabled);
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

[els.productDialog, els.deleteDialog].forEach(dialog => {
    dialog.addEventListener("mousedown", event => {
        if (event.target === dialog) closeAllDialogs();
    });
    dialog.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", closeAllDialogs);
    });
});

// ==========================================
// Form: fill, validate, build payload
// ==========================================

const FIELD_NAMES = ["name", "category", "brand", "price", "oldPrice", "stock", "rating", "image", "description"];

function setError(name, message) {
    const field = els.form.elements[name];
    const errorEl = document.getElementById(`pf-${name}-error`);
    if (!field || !errorEl) return;

    errorEl.textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
}

function clearErrors() {
    FIELD_NAMES.forEach(name => setError(name, ""));
}

function updateImagePreview() {
    const src = imageSrc(els.form.elements.image.value);
    els.imagePreview.style.backgroundImage = src ? `url("${src.replace(/"/g, "%22")}")` : "none";
}

function fillForm(product) {
    const f = els.form.elements;
    clearErrors();

    f.id.value = product?._id || "";
    f.name.value = product?.name || "";
    f.category.value = product?.category || "";
    f.brand.value = product?.brand ?? "Glow Beauty";
    f.price.value = product?.price ?? "";
    f.oldPrice.value = product?.oldPrice ?? "";
    f.stock.value = product?.stock ?? 0;
    f.rating.value = product?.rating ?? 0;
    f.image.value = product?.image || "";
    f.description.value = product?.description || "";
    f.isFeatured.checked = Boolean(product?.isFeatured);
    f.isBestSeller.checked = Boolean(product?.isBestSeller);
    f.isNewArrival.checked = Boolean(product?.isNewArrival);

    updateImagePreview();
}

// Same rules as backend/models/Product.js
const validators = {
    name(value) {
        if (!value) return "Enter the product name.";
        if (value.length < 2) return "The name must have at least 2 characters.";
        return "";
    },
    category(value) {
        return Object.hasOwn(CATEGORY_NAMES, value) ? "" : "Choose a category.";
    },
    brand(value) {
        return value.length > 80 ? "The brand must be 80 characters or fewer." : "";
    },
    price(value) {
        if (value === "") return "Enter the price.";
        if (!Number.isFinite(Number(value)) || Number(value) < 0) return "The price must be 0 or more.";
        return "";
    },
    oldPrice(value, all) {
        if (value === "") return "";
        if (!Number.isFinite(Number(value)) || Number(value) < 0) return "The old price must be 0 or more.";
        if (all.price !== "" && Number(value) <= Number(all.price)) return "The old price must be higher than the price.";
        return "";
    },
    stock(value) {
        if (value === "") return "Enter the stock quantity.";
        if (!Number.isInteger(Number(value)) || Number(value) < 0) return "Stock must be a whole number, 0 or more.";
        return "";
    },
    rating(value) {
        if (value === "") return "";
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0 || n > 5) return "The rating must be between 0 and 5.";
        return "";
    },
    image(value) {
        return value ? "" : "Enter an image path or URL.";
    },
    description(value) {
        if (!value) return "Enter a description.";
        if (value.length < 10) return "The description must have at least 10 characters.";
        return "";
    }
};

function readValues() {
    const values = {};
    FIELD_NAMES.forEach(name => {
        values[name] = String(els.form.elements[name].value).trim();
    });
    return values;
}

function validateForm() {
    const values = readValues();
    let firstInvalid = null;

    FIELD_NAMES.forEach(name => {
        const message = validators[name](values[name], values);
        setError(name, message);
        if (message && !firstInvalid) firstInvalid = els.form.elements[name];
    });

    firstInvalid?.focus();
    return !firstInvalid;
}

function buildPayload() {
    const v = readValues();
    const f = els.form.elements;
    const existing = state.products.find(p => p._id === f.id.value);

    return {
        name: v.name,
        slug: slugify(v.name),
        category: v.category,
        categoryName: CATEGORY_NAMES[v.category],
        brand: v.brand || "Glow Beauty",
        price: Number(v.price),
        oldPrice: v.oldPrice === "" ? null : Number(v.oldPrice),
        description: v.description,
        image: v.image,
        // Keep the existing gallery when editing, but never leave it empty
        gallery: existing?.gallery?.length ? existing.gallery : [v.image],
        rating: v.rating === "" ? 0 : Number(v.rating),
        stock: Number(v.stock),
        isFeatured: f.isFeatured.checked,
        isBestSeller: f.isBestSeller.checked,
        isNewArrival: f.isNewArrival.checked
    };
}

// ==========================================
// Add / edit / delete actions
// ==========================================

function openAddDialog() {
    fillForm(null);
    els.productTitle.textContent = "Add product";
    els.submit.textContent = "Add product";
    openDialog(els.productDialog, els.form.elements.name);
}

function openEditDialog(id) {
    const product = state.products.find(p => p._id === id);
    if (!product) {
        showToast("This product no longer exists. The list was refreshed.", "warning");
        loadProducts();
        return;
    }

    fillForm(product);
    els.productTitle.textContent = "Edit product";
    els.submit.textContent = "Save changes";
    openDialog(els.productDialog, els.form.elements.name);
}

els.form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!validateForm()) return;

    const id = els.form.elements.id.value;
    const isEdit = Boolean(id);
    const label = els.submit.textContent;

    els.submit.disabled = true;
    els.submit.textContent = isEdit ? "Saving…" : "Adding…";

    try {
        const payload = buildPayload();

        if (isEdit) await updateProduct(id, payload);
        else await createProduct(payload);

        showToast(isEdit ? "Changes saved." : "Product added.", "success");
        closeAllDialogs();
        await loadProducts();
    } catch (error) {
        showToast(error.message, "error", 5000);
    } finally {
        els.submit.disabled = false;
        els.submit.textContent = label;
    }
});

function openDeleteDialog(id) {
    const product = state.products.find(p => p._id === id);
    if (!product) return;

    pendingDelete = product;
    els.deleteText.textContent = `“${product.name}” will be removed from the shop and the database. This cannot be undone.`;
    openDialog(els.deleteDialog, document.querySelector("#delete-dialog [data-close-dialog]"));
}

els.deleteConfirm.addEventListener("click", async () => {
    if (!pendingDelete) return;

    const product = pendingDelete;
    els.deleteConfirm.disabled = true;
    els.deleteConfirm.textContent = "Deleting…";

    try {
        await deleteProduct(product._id);
        showToast(`Deleted “${product.name}”.`, "success");
        closeAllDialogs();
        await loadProducts();
    } catch (error) {
        showToast(error.message, "error", 5000);
    } finally {
        els.deleteConfirm.disabled = false;
        els.deleteConfirm.textContent = "Delete product";
    }
});

// ==========================================
// Events
// ==========================================

els.addButton.addEventListener("click", openAddDialog);

els.search.addEventListener("input", () => {
    state.search = els.search.value;
    if (state.products.length) render();
});

els.category.addEventListener("change", () => {
    state.category = els.category.value;
    if (state.products.length) render();
});

els.sort.addEventListener("change", () => {
    state.sort = els.sort.value;
    if (state.products.length) render();
});

els.form.elements.image.addEventListener("input", updateImagePreview);

// Clear a field's error as soon as the person edits it
els.form.addEventListener("input", event => {
    const name = event.target.name;
    if (FIELD_NAMES.includes(name)) setError(name, "");
});

els.rows.addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");

    if (edit) openEditDialog(edit.dataset.edit);
    if (del) openDeleteDialog(del.dataset.delete);
});

els.state.addEventListener("click", event => {
    if (event.target.closest("[data-retry]")) loadProducts();
    if (event.target.closest("[data-add]")) openAddDialog();
});

// Hide thumbnails whose image cannot be loaded
document.addEventListener("error", event => {
    if (event.target instanceof HTMLImageElement && event.target.classList.contains("admin-thumb")) {
        event.target.classList.add("is-broken");
    }
}, true);

loadProducts();
