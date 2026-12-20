
import { getItem, setItem, removeItem } from "../core/storage.js";
import { getProductById, getAllProducts } from "./products.api.js";
import { getCurrentUser } from "./auth.api.js";

function getWishlistKey() {
    const user = getCurrentUser();
    return user ? `glow_beauty_wishlist_${user.email}` : "glow_beauty_wishlist_guest";
}

const getProductId = item => String(item?._id ?? item?.id ?? "");

export function getWishlist() {
    return getItem(getWishlistKey()) || [];
}

export async function addToWishlist(productId) {
    const product = await getProductById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    const wishlist = getWishlist();

    const exists = wishlist.some(
        item => getProductId(item) === String(productId)
    );

    if (!exists) {
        wishlist.push(product);
        setItem(getWishlistKey(), wishlist);
    }

    return wishlist;
}

export function removeFromWishlist(productId) {
    const wishlist = getWishlist().filter(
        item => getProductId(item) !== String(productId)
    );

    if (wishlist.length === 0) {
        removeItem(getWishlistKey());
    } else {
        setItem(getWishlistKey(), wishlist);
    }

    return wishlist;
}

export function isInWishlist(productId) {
    return getWishlist().some(
        item => getProductId(item) === String(productId)
    );
}

export function clearWishlist() {
    removeItem(getWishlistKey());
}


export async function syncWishlistWithServer() {
    const wishlist = getWishlist();
    const result = { changed: false, removed: 0 };
    if (wishlist.length === 0) return result;

    const products = await getAllProducts();
    if (products.length === 0) return result;

    const byId = new Map(products.map(p => [getProductId(p), p])
);
    const bySlug = new Map(products.filter(p => p.slug).map(p => [p.slug, p]));

    const synced = [];
    const seen = new Set();
    for (const item of wishlist) {
        const fresh = byId.get(getProductId(item)) || (item.slug && bySlug.get(item.slug));
        if (!fresh || seen.has(getProductId(fresh))) { 
            result.removed += 1;
            continue;
        }
        seen.add(getProductId(fresh));
        synced.push(fresh);
    }

    result.changed = JSON.stringify(synced) !== JSON.stringify(wishlist);
    if (result.changed) {
        if (synced.length === 0) {
            removeItem(getWishlistKey());
        } else {
            setItem(getWishlistKey(), synced);
        }
    }
    return result;
}

