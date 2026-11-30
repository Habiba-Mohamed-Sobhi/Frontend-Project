import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";

const navbarContainer = document.getElementById("navbar");
const footerContainer = document.getElementById("footer");

// Pages live in /pages/, so shared links need to go up one level
renderNavbar(navbarContainer, "../");
renderFooter(footerContainer, "../");

// Highlight the current page in the navbar (navbar.css styles aria-current="page")
navbarContainer
    ?.querySelector('.navbar-links a[href$="pages/about.html"]')
    ?.setAttribute("aria-current", "page");
