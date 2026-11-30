import { getItem, setItem } from "../core/storage.js";
import { generateId } from "../core/utils.js";
import { getCurrentUser } from "./auth.api.js";
import { getCart, getCartTotal, clearCart } from "./cart.api.js";

const ORDERS_KEY = "glow_beauty_orders";

export function getAllOrders() {
    return getItem(ORDERS_KEY) || [];
}

export function createOrder(shippingInfo) {
    const user = getCurrentUser();
    if (!user) {
        throw new Error("Please login before placing an order");
    }
    const cart = getCart();
    if (cart.length === 0) {
        throw new Error("Your cart is empty");
    }
    const order = {
        id: generateId(),
        userId: user.id,
        items: cart,
        total: getCartTotal(),
        shippingInfo: shippingInfo,
        status: "Pending",
        date: new Date().toISOString()
    };
    const orders = getAllOrders();
    orders.push(order);
    setItem(ORDERS_KEY, orders);
    clearCart();
    return order;
}

export function getUserOrders() {
    const user = getCurrentUser();
    if (!user) {
        return [];
    }
    return getAllOrders().filter(
        order => order.userId === user.id
    );
}

export function getOrderById(orderId) {
    return getAllOrders().find(
        order => String(order.id) === String(orderId)
    ) || null;
}

export function updateOrderStatus(orderId, newStatus) {
    const orders = getAllOrders();
    const order = orders.find(
        order => String(order.id) === String(orderId)
    );
    if (!order) {
        throw new Error("Order not found");
    }
    order.status = newStatus;
    setItem(ORDERS_KEY, orders);
    return order;
}