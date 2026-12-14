
import { apiRequest } from "./config.js";

function normalizeProduct(product) {
    return { ...product, id: String(product._id ?? product.id) };
}

export async function getAllProducts() {
    try {
        const response = await apiRequest("/products");


        if (Array.isArray(response)) {
            return response.map(normalizeProduct);
        }

        if (Array.isArray(response?.products)) {
            return response.products.map(normalizeProduct);
        }

        if (Array.isArray(response?.data)) {
            return response.data.map(normalizeProduct);
        }

        console.error("Invalid products response:", response);
        return [];

    } catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}

export async function getProductById(id) {
    try {
        const product = await apiRequest(`/products/${encodeURIComponent(id)}`);
        return product ? normalizeProduct(product) : null;
    } catch (error) {
        if (error.message.startsWith("Cannot connect")) {
            throw error;
        }
        console.error("Error loading product:", error);
        return null;
    }
}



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
