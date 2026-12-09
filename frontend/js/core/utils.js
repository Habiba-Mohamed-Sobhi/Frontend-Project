export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

export function formatPrice(price) {
    return `${Number(price).toFixed(2)} EGP`;
}

export function formatDate(date) {
    return new Date(date).toLocaleDateString("en-GB");
}

export function isEmpty(value) {
    return value === null ||value === undefined ||value.toString().trim() === "";
}