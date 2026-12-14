import { apiRequest } from "./config.js";

export function getContactMessages() {
    return apiRequest("/messages");
}

export function sendContactMessage(data) {
    return apiRequest("/messages", {
        method: "POST",
        body: data
    });
}
