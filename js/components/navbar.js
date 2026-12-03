import { getCurrentUser, logoutUser } from "../api/auth.api.js";

export function renderNavbar(container, basePath = "../") {

    if (!container) return;

    const user = getCurrentUser();

    const authHtml = user
        ? `
            <span class="navbar-user">Hi, <span data-user-name></span></span>
            <button class="btn btn-ghost" type="button" data-logout>Logout</button>
        `
        : `
            <a href="${basePath}pages/login.html">Login</a>
            <a class="btn btn-primary" href="${basePath}pages/register.html">Register</a>
        `;

    container.innerHTML = `
        <nav class="site-navbar">

            <a class="navbar-brand" href="${basePath}index.html">
                <img src="${basePath}assets/images/logo/logo.png" alt="Glow Beauty">
            </a>

            <button
                class="btn btn-ghost navbar-toggle"
                type="button"
                aria-expanded="false"
                aria-label="Toggle navigation"
                data-nav-toggle
            >
                Menu
            </button>

            <div class="navbar-links" data-nav-links>

                <a href="${basePath}index.html">Home</a>

                <a href="${basePath}pages/shop.html">Shop</a>

                <a href="${basePath}pages/about.html">About</a>

                <a href="${basePath}pages/contact.html">Contact</a>

            </div>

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
                >
                    Theme
                </button>

            </div>

        </nav>
    `;

    const userNameEl = container.querySelector("[data-user-name]");
    if (userNameEl && user) {
        userNameEl.textContent = user.name.split(" ")[0];
    }

    container.querySelector("[data-logout]")?.addEventListener("click", function () {
        logoutUser();
        window.location.href = `${basePath}index.html`;
    });

    const toggleButton =
        container.querySelector("[data-nav-toggle]");

    const links =
        container.querySelector("[data-nav-links]");

    toggleButton?.addEventListener("click", function () {

        const isOpen = links.classList.toggle("is-open");

        toggleButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });
}
