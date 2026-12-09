
// ==========================================
// Toast Notification Component
// ==========================================

const DEFAULT_DURATION = 3000;

const VALID_TYPES = ["success", "error", "warning", "info"];

// ==========================================
// Show Toast Notification
// ==========================================

export function showToast(
    message,
    type = "success",
    duration = DEFAULT_DURATION
) {
    // Validate message
    if (!message) return;

    // Validate notification type
    const toastType = VALID_TYPES.includes(type)
        ? type
        : "success";

    // Validate duration
    const toastDuration =
        Number.isFinite(duration) && duration > 0
            ? duration
            : DEFAULT_DURATION;

    // Get or create toast region
    let region = document.querySelector(".toast-region");

    if (!region) {
        region = document.createElement("div");

        region.className = "toast-region";

        region.setAttribute("aria-live", "polite");
        region.setAttribute("aria-relevant", "additions");
        region.setAttribute("aria-atomic", "false");

        document.body.append(region);
    }

    // Create toast element
    const toast = document.createElement("div");

    toast.className = `toast toast--${toastType}`;

    toast.setAttribute("role", "status");

    toast.textContent = String(message);

    // Add toast to region
    region.append(toast);

    // Remove toast after duration
    window.setTimeout(() => {
        toast.classList.add("toast--hide");

        toast.addEventListener(
            "transitionend",
            () => toast.remove(),
            { once: true }
        );

        // Fallback removal if no CSS transition exists
        window.setTimeout(() => {
            toast.remove();
        }, 500);

    }, toastDuration);
}
