
export function renderFooter(container, basePath = "../") {

    if (!container) return;

    container.innerHTML = `

        <footer class="site-footer">

            <div class="footer-inner">

                <div>

                    <a class="navbar-brand" href="${basePath}index.html">
                        <img src="${basePath}assets/images/logo/logo.png" alt="Glow Beauty">
                    </a>

                    <p>
                        Beauty essentials selected with care.
                    </p>

                </div>

                <div>

                    <h3>Explore</h3>

                    <p>
                        <a href="${basePath}pages/shop.html">
                            Shop
                        </a>
                    </p>

                    <p>
                        <a href="${basePath}pages/about.html">
                            About Us
                        </a>
                    </p>

                </div>

                <div>

                    <h3>Help</h3>

                    <p>
                        <a href="${basePath}pages/contact.html">
                            Contact
                        </a>
                    </p>

                    <p>
                        <a href="${basePath}pages/account.html">
                            My Account
                        </a>
                    </p>

                </div>

            </div>

            <div class="footer-bottom">

                © ${new Date().getFullYear()} Glow Beauty

            </div>

        </footer>

    `;
}
