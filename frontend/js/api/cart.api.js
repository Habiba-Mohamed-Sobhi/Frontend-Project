
import { getItem, setItem, removeItem } from "../core/storage.js";
import { getProductById } from "./products.api.js";

const CART_KEY = "glow_beauty_cart";

const getProductId = item => String(item?._id ?? item?.id ?? "");

export function getCart() {
    return getItem(CART_KEY) || [];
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

    setItem(CART_KEY, cart);
    return cart;
}

export function removeFromCart(productId) {
    const cart = getCart().filter(
        item => getProductId(item) !== String(productId)
    );

    if (cart.length === 0) {
        removeItem(CART_KEY);
    } else {
        setItem(CART_KEY, cart);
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
    setItem(CART_KEY, cart);

    return cart;
}

export function clearCart() {
    removeItem(CART_KEY);
}

export function getCartTotal() {
    return getCart().reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
}
