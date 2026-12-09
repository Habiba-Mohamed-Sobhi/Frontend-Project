import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";

const navbarContainer = document.getElementById("navbar");

renderNavbar(navbarContainer, "../");
renderFooter(document.getElementById("footer"), "../");

navbarContainer
    ?.querySelector('.navbar-links a[href$="pages/contact.html"]')
    ?.setAttribute("aria-current", "page");


/* ==================================
   Elements
================================== */

const form = document.getElementById("contact-form");
const successBox = document.getElementById("contact-success");
const successText = document.getElementById("contact-success-text");
const resetButton = document.getElementById("contact-reset");
const submitButton = form.querySelector('button[type="submit"]');
const messageField = form.elements.message;
const counter = document.getElementById("contact-message-count");

const MESSAGE_MAX = 500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


/* ==================================
   Validation
================================== */

const rules = {
    name(value) {
        if (!value) return "Enter your name.";
        if (value.length < 2) return "Your name must have at least 2 characters.";
        return "";
    },

    email(value) {
        if (!value) return "Enter your email address.";
        if (!EMAIL_PATTERN.test(value)) return "Enter a valid email, like name@example.com.";
        return "";
    },

    subject(value) {
        if (!value) return "Enter a subject.";
        if (value.length < 3) return "The subject must have at least 3 characters.";
        return "";
    },

    message(value) {
        if (!value) return "Write your message.";
        if (value.length < 10) return "Your message must have at least 10 characters.";
        return "";
    }
};

function setFieldError(field, message) {
    const errorElement = document.getElementById(`${field.id}-error`);

    errorElement.textContent = message;

    if (message) {
        field.setAttribute("aria-invalid", "true");
    } else {
        field.removeAttribute("aria-invalid");
    }
}

function validateField(field) {
    const message = rules[field.name](field.value.trim());

    setFieldError(field, message);

    return message === "";
}

function validateForm() {
    let firstInvalid = null;

    Object.keys(rules).forEach(function (name) {
        const field = form.elements[name];

        if (!validateField(field) && !firstInvalid) {
            firstInvalid = field;
        }
    });

    firstInvalid?.focus();

    return firstInvalid === null;
}


/* ==================================
   Sending
   Uses contact.api.js (Person 9) when it exports sendContactMessage(data).
   Until then the message is simulated so the page works on its own.
================================== */

async function sendMessage(data) {
    let api = null;

    try {
        api = await import("../api/contact.api.js");
    } catch (error) {
        api = null;
    }

    if (api && typeof api.sendContactMessage === "function") {
        const result = await api.sendContactMessage(data);

        if (result && result.success === false) {
            throw new Error(result.message || "Message could not be sent.");
        }

        return result;
    }

    // Phase 1 fallback: pretend to send
    await new Promise(function (resolve) {
        window.setTimeout(resolve, 600);
    });

    return { success: true };
}


/* ==================================
   Events
================================== */

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!validateForm()) return;

    const data = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
        await sendMessage(data);

        successText.textContent =
            `Thanks, ${data.name}. We will reply to ${data.email} within two business days.`;

        form.hidden = true;
        successBox.hidden = false;
        successBox.focus();

        showToast("Message sent", "success");

    } catch (error) {
        showToast(error.message || "Message could not be sent. Try again.", "error");

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send message";
    }
});

// Check a field when the user leaves it; clear its error as soon as they fix it
Object.keys(rules).forEach(function (name) {
    const field = form.elements[name];

    field.addEventListener("blur", function () {
        validateField(field);
    });

    field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
            validateField(field);
        }
    });
});

messageField.addEventListener("input", function () {
    counter.textContent = `${messageField.value.length} / ${MESSAGE_MAX}`;
});

resetButton.addEventListener("click", function () {
    form.reset();
    counter.textContent = `0 / ${MESSAGE_MAX}`;

    successBox.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
});
