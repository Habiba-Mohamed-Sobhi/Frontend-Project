import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { registerUser, getCurrentUser } from "../api/auth.api.js";
import { isValidEmail, isEmpty } from "../core/utils.js";

renderNavbar(document.getElementById("site-navbar"), "../");
renderFooter(document.getElementById("site-footer"), "../");

const form = document.getElementById("register-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");
const messageEl = document.getElementById("form-message");

const MIN_PASSWORD_LENGTH = 8;

if (getCurrentUser()) {
  window.location.href = "../index.html";
}

function setError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  errorEl.textContent = message;
  input.classList.toggle("is-invalid", Boolean(message));
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `form-message form-message--${type}`;
}

function validate() {
  let valid = true;

  if (isEmpty(nameInput.value)) {
    setError(nameInput, "Full name is required");
    valid = false;
  } else if (nameInput.value.trim().length < 3) {
    setError(nameInput, "Name must be at least 3 characters");
    valid = false;
  } else {
    setError(nameInput, "");
  }

  if (isEmpty(emailInput.value)) {
    setError(emailInput, "Email is required");
    valid = false;
  } else if (!isValidEmail(emailInput.value.trim())) {
    setError(emailInput, "Please enter a valid email");
    valid = false;
  } else {
    setError(emailInput, "");
  }

  if (isEmpty(passwordInput.value)) {
    setError(passwordInput, "Password is required");
    valid = false;
  } else if (passwordInput.value.length < MIN_PASSWORD_LENGTH) {
    setError(passwordInput, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    valid = false;
  } else {
    setError(passwordInput, "");
  }

  if (isEmpty(confirmInput.value)) {
    setError(confirmInput, "Please confirm your password");
    valid = false;
  } else if (confirmInput.value !== passwordInput.value) {
    setError(confirmInput, "Passwords do not match");
    valid = false;
  } else {
    setError(confirmInput, "");
  }

  return valid;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showMessage("", "");

  if (!validate()) return;

  try {
    const user = registerUser({
      name: nameInput.value,
      email: emailInput.value,
      password: passwordInput.value,
    });
    showToast("Account created successfully!", "success");
    setTimeout(() => {
      window.location.href = "../index.html";
    }, 1200);
  } catch (error) {
    showMessage(error.message, "error");
  }
});

[nameInput, emailInput, passwordInput, confirmInput].forEach((input) => {
  input.addEventListener("input", () => setError(input, ""));
});