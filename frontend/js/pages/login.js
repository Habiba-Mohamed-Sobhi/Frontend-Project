import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { isValidEmail, isEmpty } from "../core/utils.js";
import { loginUser, loginAdmin, getCurrentUser } from "../api/auth.api.js";

renderNavbar(document.getElementById("site-navbar"), "../");
renderFooter(document.getElementById("site-footer"), "../");

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const messageEl = document.getElementById("form-message");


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
  } else {
    setError(passwordInput, "");
  }

  return valid;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("", "");

  if (!validate()) return;

  try {
    const user =
      (await loginAdmin(emailInput.value, passwordInput.value)) ||
      loginUser(emailInput.value, passwordInput.value);
    showToast(`Welcome back, ${user.name.split(" ")[0]}!`, "success");
    setTimeout(() => {
      window.location.href = "../index.html";
    }, 1000);
  } catch (error) {
    showMessage(error.message, "error");
  }
});

[emailInput, passwordInput].forEach((input) => {
  input.addEventListener("input", () => setError(input, ""));
});