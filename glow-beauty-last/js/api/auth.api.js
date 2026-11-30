import { getItem, setItem, removeItem } from "../core/storage.js";
import { generateId, isValidEmail, isEmpty } from "../core/utils.js";

const USERS_KEY = "glow_beauty_users";
const CURRENT_USER_KEY = "glow_beauty_current_user";

function getUsers() {
    return getItem(USERS_KEY) || [];
}


export function registerUser(userData) {
    const { name, email, password } = userData;
    const normalizedEmail = email?.trim().toLowerCase();
    if (isEmpty(name) || isEmpty(email) || isEmpty(password)) {
        throw new Error("All fields are required");
    }
    if (!isValidEmail(normalizedEmail)) {
        throw new Error("Invalid email address");
    }
    const users = getUsers();
    const existingUser = users.find(
        user => user.email.toLowerCase() === normalizedEmail.toLowerCase()
    );
    if (existingUser) {
        throw new Error("Email is already registered");
    }
    const newUser = {
        id: generateId(),
        name: name.trim(),
        email:normalizedEmail,
        password: password
    };
    users.push(newUser);
    setItem(USERS_KEY, users);
    const { password: savedPassword, ...safeUser } = newUser;
    setItem(CURRENT_USER_KEY, safeUser);
    return safeUser;
}

export function loginUser(email, password) {
    if (isEmpty(email) || isEmpty(password)) {
        throw new Error("Email and password are required");
    }
    const users = getUsers();
    const user = users.find(
        user => user.email.toLowerCase() === email.trim().toLowerCase() && user.password === password
    );
    if (!user) {
        throw new Error("Invalid email or password");
    }
    const { password: savedPassword, ...safeUser } = user;
    setItem(CURRENT_USER_KEY, safeUser);
    return safeUser;
}

export function getCurrentUser() {
    return getItem(CURRENT_USER_KEY);
}

export function isLoggedIn() {
    return getCurrentUser() !== null;
}

export function logoutUser() {
    removeItem(CURRENT_USER_KEY);
}