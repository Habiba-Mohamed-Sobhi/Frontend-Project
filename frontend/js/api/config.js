
// ==========================================
// API Configuration
// ==========================================

// Backend base URL
// Make sure the port and /api prefix match Person 6's backend.
export const API_BASE_URL = "http://localhost:5000/api";

// ==========================================
// Common API Request Function
// ==========================================

export async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

    const headers = {
        ...options.headers
    };

    const requestOptions = {
        ...options,
        headers
    };

    // Convert JavaScript objects to JSON
    // Do not set Content-Type manually for FormData
    if (
        options.body !== undefined &&
        options.body !== null &&
        !(options.body instanceof FormData)
    ) {
        headers["Content-Type"] = "application/json";

        if (typeof options.body !== "string") {
            requestOptions.body = JSON.stringify(options.body);
        }
    }

    try {
        const response = await fetch(url, requestOptions);

        // Handle responses with no content
        if (response.status === 204) {
            return null;
        }

        const contentType = response.headers.get("content-type") || "";

        const data = contentType.includes("application/json")
            ? await response.json()
            : await response.text();

        // Handle HTTP errors
        if (!response.ok) {
            const message =
                typeof data === "object" && data !== null
                    ? data.message || data.error
                    : data;

            throw new Error(
                message || `Request failed with status ${response.status}`
            );
        }

        return data;

    } catch (error) {
        console.error("API Request Error:", error);

        // Give a clearer message for network/connection errors
        if (error instanceof TypeError) {
            throw new Error(
                "Cannot connect to the server. Please check that the backend is running."
            );
        }

        throw error;
    }
}
