
import { getItem, setItem, removeItem } from "../core/storage.js";
import { getProductById, getAllProducts } from "./products.api.js";
import { getCurrentUser } from "./auth.api.js";

function getCartKey() {
    const user = getCurrentUser();
    return user ? `glow_beauty_cart_${user.email}` : "glow_beauty_cart_guest";
}

const getProductId = item => String(item?._id ?? item?.id ?? "");

export function getCart() {
    return getItem(getCartKey()) || [];
}

export async function addToCart(productId) {
    const product = await getProductById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    const cart = getCart();

    const existingItem = cart.find(
        item => getProductId(item) === String(productId)
    );

    const currentQuantity = existingItem ? existingItem.quantity : 0;
    if (currentQuantity >= product.stock) {
        throw new Error("Not enough stock available");
    }

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    setItem(getCartKey(), cart);
    return cart;
}

export function removeFromCart(productId) {
    const cart = getCart().filter(
        item => getProductId(item) !== String(productId)
    );

    if (cart.length === 0) {
        removeItem(getCartKey());
    } else {
        setItem(getCartKey(), cart);
    }

    return cart;
}

export function updateCartQuantity(productId, quantity) {
    const cart = getCart();

    const item = cart.find(
        item => getProductId(item) === String(productId)
    );

    if (!item) return cart;

    const newQuantity = Number(quantity);

    if (!Number.isInteger(newQuantity)) {
        throw new Error("Quantity must be a whole number");
    }

    if (newQuantity <= 0) {
        return removeFromCart(productId);
    }
    if (newQuantity > item.stock) {
        throw new Error("Not enough stock available");
    }

    item.quantity = newQuantity;
    setItem(getCartKey(), cart);

    return cart;
}

export function clearCart() {
    removeItem(getCartKey());
}

export function getCartTotal() {
    return getCart().reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
}


export async function syncCartWithServer() {
    const cart = getCart();
    const result = { changed: false, removed: 0, adjusted: 0, updated: 0 };
    if (cart.length === 0) return result;

    const products = await getAllProducts();
    if (products.length === 0) return result;

   const byId = new Map(products.map(p => [getProductId(p), p]));
    const bySlug = new Map(products.filter(p => p.slug).map(p => [p.slug, p]));

    const synced = [];
    for (const item of cart) {
        const fresh = byId.get(getProductId(item)) || (item.slug && bySlug.get(item.slug));
        if (!fresh || Number(fresh.stock) <= 0) {
            result.removed += 1;
            continue;
        }
        let quantity = Number(item.quantity) || 1;
        if (quantity > fresh.stock) {
            quantity = fresh.stock;
            result.adjusted += 1;
        }
        if (fresh.price !== item.price || fresh.name !== item.name || fresh.stock !== item.stock) {
            result.updated += 1;
        }
        synced.push({ ...fresh, quantity });
    }

    result.changed = JSON.stringify(synced) !== JSON.stringify(cart);
    if (result.changed) {
        if (synced.length === 0) {
            removeItem(getCartKey());
        } else {
            setItem(getCartKey(), synced);
        }
    }
    return result;
}

