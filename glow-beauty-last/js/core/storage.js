export function setItem(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

export function getItem(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

export function removeItem(key) {
    localStorage.removeItem(key);
}

export function clearStorage() {
    const keys = [
        "glow_beauty_cart",
        "glow_beauty_wishlist",
        "glow_beauty_users",
        "glow_beauty_current_user",
        "glow_beauty_orders",
        "glow_beauty_messages",
        "glowBeautyTheme"
    ];
    keys.forEach(key => localStorage.removeItem(key));
}