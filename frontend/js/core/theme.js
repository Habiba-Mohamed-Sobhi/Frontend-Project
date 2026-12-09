const THEME_KEY = "glowBeautyTheme";
const DEFAULT_THEME = "light";

// ==========================================
// Get Saved Theme
// ==========================================

export function getSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_KEY);

        return savedTheme === "dark" || savedTheme === "light"
            ? savedTheme
            : DEFAULT_THEME;

    } catch (error) {
        console.error("Error reading saved theme:", error);
        return DEFAULT_THEME;
    }
}

// ==========================================
// Apply Theme
// ==========================================

export function applySavedTheme() {
    const theme = getSavedTheme();

    document.documentElement.setAttribute("data-theme", theme);

    return theme;
}

// ==========================================
// Toggle Theme
// ==========================================

export function toggleTheme() {
    const currentTheme =
        document.documentElement.getAttribute("data-theme") ||
        DEFAULT_THEME;

    const newTheme = currentTheme === "light" ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", newTheme);

    try {
        localStorage.setItem(THEME_KEY, newTheme);
    } catch (error) {
        console.error("Error saving theme:", error);
    }

    return newTheme;
}

// ==========================================
// Initialize Theme Button
// ==========================================

export function initializeTheme() {
    applySavedTheme();

    document.addEventListener("click", function (event) {
        const target = event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const themeButton = target.closest("[data-theme-toggle]");

        if (themeButton) {
            const newTheme = toggleTheme();

            themeButton.setAttribute(
                "aria-label",
                `Switch to ${newTheme === "light" ? "dark" : "light"} mode`
            );
        }
    });
}

// Apply saved theme when this module loads
initializeTheme();
