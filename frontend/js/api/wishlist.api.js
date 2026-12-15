
import { getItem, setItem, removeItem } from "../core/storage.js";
import { getProductById } from "./products.api.js";

const WISHLIST_KEY = "glow_beauty_wishlist";

export function getWishlist() {
    return getItem(WISHLIST_KEY) || [];
}

export async function addToWishlist(productId) {
    const product = await getProductById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    const wishlist = getWishlist();

    const exists = wishlist.some(
        item => String(item._id ?? item.id) === String(productId)
    );

    if (!exists) {
        wishlist.push(product);
        setItem(WISHLIST_KEY, wishlist);
    }

    return wishlist;
}

export function removeFromWishlist(productId) {
    const wishlist = getWishlist().filter(
        item => String(item._id ?? item.id) !== String(productId)
    );

    if (wishlist.length === 0) {
        removeItem(WISHLIST_KEY);
    } else {
        setItem(WISHLIST_KEY, wishlist);
    }

    return wishlist;
}

export function isInWishlist(productId) {
    return getWishlist().some(
        item => String(item._id ?? item.id) === String(productId)
    );
}

export function clearWishlist() {
    removeItem(WISHLIST_KEY);
}
