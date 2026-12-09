
import { apiRequest } from "./config.js";

// ==========================================
// Get All Products
// ==========================================

export async function getAllProducts() {
    try {
        const response = await apiRequest("/products");

        // Support common API response formats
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

    } catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}

// ==========================================
// Get Product By ID
// ==========================================

export async function getProductById(id) {
    const products = await getAllProducts();

    return (
        products.find(
            product => String(product.id) === String(id)
        ) || null
    );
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
