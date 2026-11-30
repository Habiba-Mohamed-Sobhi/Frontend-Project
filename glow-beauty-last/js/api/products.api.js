export async function getAllProducts() {
    try {
        const response = await fetch(
            new URL("../../data/products.json", import.meta.url)
        );
        if (!response.ok) {
            throw new Error("Failed to load products");
        }
        return await response.json();
    } catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}

export async function getProductById(id) {
    const products = await getAllProducts();
    return products.find(product => String(product.id) === String(id)) || null;
}

export async function getProductsByCategory(category) {
    const products = await getAllProducts();
    return products.filter(
        product => product.category.toLowerCase() === category.toLowerCase()
    );
}

export async function searchProducts(keyword) {
    const products = await getAllProducts();
    return products.filter(product => product.name.toLowerCase().includes(keyword.toLowerCase())
    );
}