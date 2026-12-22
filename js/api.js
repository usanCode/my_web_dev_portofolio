

// Shared function for communicating with the backend

async function apiRequest(endpoint, options = {}) {

    const token = localStorage.getItem("token");

    const headers = options.headers || {};

    // Add the authentication token when available
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    // Send the request to the backend
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: headers
    });

    // Read the backend response
    const result = await response.json();

    // Check whether the request was successful
    if (!response.ok) {

        const errorMessage = result.message ||
            (result.errors && result.errors.join(", ")) ||
            "Something went wrong.";

        throw new Error(errorMessage);
    }

    return result;
}

// Check whether the user is still logged in
async function checkAuth() {

    const token = localStorage.getItem("token");

    // No token means the user is not logged in
    if (!token) {
        window.location.href = "../authentification/signin.html";
        return;
    }

    try {

        // Ask the backend to verify the token
        const result = await apiRequest("/auth/me");

        return result.data;

    } catch (error) {

        // Remove an invalid or expired token
        localStorage.removeItem("token");

        // Return the user to the sign-in page
        window.location.href = "../authentification/signin.html";

    }
}