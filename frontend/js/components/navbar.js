import { getCurrentUser, logoutUser, isAdmin } from "../api/auth.api.js";

// ==========================================
// Render Navbar
// ==========================================

export function renderNavbar(container, basePath = "../") {
    if (!container) return;

    const user = getCurrentUser();
    const showAdmin = isAdmin();

    // Authentication Links
    const authHtml = user
        ? `
            <span class="navbar-user">
                Hi, <span data-user-name></span>
            </span>

            <button
                class="btn btn-ghost"
                type="button"
                data-logout
            >
                Logout
            </button>
        `
        : `
            <a href="${basePath}pages/login.html">Login</a>

            <a class="btn btn-primary" href="${basePath}pages/register.html">
                Register
            </a>
        `;

    // Navbar HTML
    container.innerHTML = `
        <nav class="site-navbar">

            <!-- Logo -->
            <a class="navbar-brand" href="${basePath}index.html">
                <img
                    src="${basePath}assets/images/logo/logo.png"
                    alt="Glow Beauty"
                >
            </a>

            <!-- Mobile Menu Button -->
            <button
                class="btn btn-ghost navbar-toggle"
                type="button"
                aria-expanded="false"
                aria-label="Toggle navigation"
                data-nav-toggle
            >
                Menu
            </button>

            <!-- Navigation Links -->
            <div class="navbar-links" data-nav-links>

                <a href="${basePath}index.html">Home</a>

                <a href="${basePath}pages/shop.html">Shop</a>

                <a href="${basePath}pages/about.html">About</a>

                <a href="${basePath}pages/contact.html">Contact</a>

                ${showAdmin ? `<a href="${basePath}pages/admin.html">Admin</a>` : ""}
                ${showAdmin ? `<a href="${basePath}pages/messages.html">Messages</a>` : ""}
            </div>

            <!-- Navbar Actions -->
            <div class="navbar-actions">

                <a href="${basePath}pages/wishlist.html">
                    Wishlist
                </a>

                <a href="${basePath}pages/cart.html">
                    Cart
                </a>

                ${authHtml}

                <button
                    class="btn btn-ghost"
                    type="button"
                    data-theme-toggle
                    aria-label="Toggle color theme"
                >
                    Theme
                </button>

            </div>

        </nav>
    `;

    // ==========================================
    // Display User Name
    // ==========================================

    const userNameEl = container.querySelector("[data-user-name]");

    if (userNameEl && user) {
        userNameEl.textContent =
            user.name?.trim().split(/\s+/)[0] || "User";
    }

    // ==========================================
    // Logout
    // ==========================================

    const logoutButton = container.querySelector("[data-logout]");

    logoutButton?.addEventListener("click", function () {
        logoutUser();
        window.location.href = `${basePath}index.html`;
    });

    // ==========================================
    // Mobile Navigation Toggle
    // ==========================================

    const toggleButton = container.querySelector("[data-nav-toggle]");
    const links = container.querySelector("[data-nav-links]");

    toggleButton?.addEventListener("click", function () {
        const isOpen = links.classList.toggle("is-open");

        toggleButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    // Close mobile menu after clicking a navigation link
    links?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", function () {
            links.classList.remove("is-open");

            toggleButton?.setAttribute("aria-expanded", "false");
        });
    });
}
