import { apiRequest } from "./config.js";


function normalizeProduct(product) {
    return { ...product, id: String(product._id ?? product.id) };
}

function extractProductsList(response) {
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
}


export async function getProducts(query = "") {
    const suffix = query
        ? (query.startsWith("?") ? query : `?${query}`)
        : "";
    const response = await apiRequest(`/products${suffix}`);
    return extractProductsList(response);
}



export async function getFeaturedProducts() {
    return getProducts("?featured=true");
}



export async function getAllProducts() {
    try {
        return await getProducts();
    } catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}

// Get Product By ID
export async function getProductById(id) {
    if (!id) return null;

    try {
        const product = await apiRequest(`/products/${encodeURIComponent(id)}`);
        return product ? normalizeProduct(product) : null;
    } catch (error) {
        if (/not found|invalid product id/i.test(error.message || "")) {
            return null;
        }
        throw error;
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