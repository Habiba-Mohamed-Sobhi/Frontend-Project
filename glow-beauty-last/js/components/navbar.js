
export function renderNavbar(container, basePath = "../") {

    if (!container) return;

    container.innerHTML = `
        <nav class="site-navbar">

            <a class="navbar-brand" href="${basePath}index.html">
                Glow Beauty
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
