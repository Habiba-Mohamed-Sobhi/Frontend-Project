
const THEME_KEY = "glowBeautyTheme";

// Apply saved theme when the page loads
export function applySavedTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "light";

    document.documentElement.setAttribute(
        "data-theme",
        savedTheme
    );

    return savedTheme;
}

// Switch between Light and Dark
export function toggleTheme() {
    const currentTheme =
        document.documentElement.getAttribute("data-theme") || "light";

    const newTheme =
        currentTheme === "light" ? "dark" : "light";

    document.documentElement.setAttribute(
        "data-theme",
        newTheme
    );

    localStorage.setItem(THEME_KEY, newTheme);

    return newTheme;
}

// Listen for clicks on the theme button
document.addEventListener("click", function (event) {
    const themeButton = event.target.closest("[data-theme-toggle]");

    if (themeButton) {
        toggleTheme();
    }
});

// Apply theme immediately
applySavedTheme();
