
import { apiRequest } from "./config.js";

function extractProductsList(response) {
    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.products)) {
        return response.products;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    console.error("Invalid products response:", response);
    return [];
}

// ==========================================
// Get Products (with optional query string)
// ==========================================

export async function getProducts(query = "") {
    const suffix = query
        ? (query.startsWith("?") ? query : `?${query}`)
        : "";
    const response = await apiRequest(`/products${suffix}`);
    return extractProductsList(response);
}

// ==========================================
// Get Featured Products
// ==========================================

export async function getFeaturedProducts() {
    return getProducts("?featured=true");
}

// ==========================================
// Get All Products
// ==========================================

export async function getAllProducts() {
    try {
        return await getProducts();
    } catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}

// ==========================================
// Get Product By ID
// ==========================================

// Get Product By ID
export async function getProductById(id) {
    if (!id) return null;

    try {
        return await apiRequest(`/products/${encodeURIComponent(id)}`);
    } catch (error) {
        if (/not found|invalid product id/i.test(error.message || "")) {
            return null;
        }
        throw error;
    }
}

// ==========================================
// Get Products By Category
// ==========================================

export async function getProductsByCategory(category) {
    const products = await getAllProducts();

    const normalizedCategory = String(category ?? "")
        .trim()
        .toLowerCase();

    return products.filter(
        product =>
            String(product.category ?? "").trim().toLowerCase() ===
            normalizedCategory
    );
}

// ==========================================
// Search Products
// ==========================================

export async function searchProducts(keyword) {
    const products = await getAllProducts();

    const normalizedKeyword = String(keyword ?? "")
        .trim()
        .toLowerCase();

    if (!normalizedKeyword) {
        return products;
    }

    return products.filter(product =>
        String(product.name ?? "")
            .toLowerCase()
            .includes(normalizedKeyword)
    );
}
