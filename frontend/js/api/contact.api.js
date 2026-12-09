import { getItem, setItem } from "../core/storage.js";
import { generateId, isValidEmail, isEmpty } from "../core/utils.js";

const CONTACT_KEY = "glow_beauty_messages";

export function getContactMessages() {
    return getItem(CONTACT_KEY) || [];
}

export function sendContactMessage(data) {
    const { name, email, subject, message } = data;
    const normalizedEmail = email?.trim().toLowerCase();
    if (
        isEmpty(name) ||
        isEmpty(email) ||
        isEmpty(subject) ||
        isEmpty(message)
    ) {
        throw new Error("All fields are required");
    }
    if (!isValidEmail(normalizedEmail)) {
        throw new Error("Invalid email address");
    }
    const newMessage = {
        id: generateId(),
        name: name.trim(),
        email: normalizedEmail,
        subject: subject.trim(),
        message: message.trim(),
        date: new Date().toISOString()
    };
    const messages = getContactMessages();
    messages.push(newMessage);
    setItem(CONTACT_KEY, messages);
    return newMessage;
}