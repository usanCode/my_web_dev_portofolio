


 // =================================
 // SIGN-UP FORM
 // =================================

const signupForm = document.querySelector("#signup-form");

if (signupForm) {

    signupForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const fullname = document.querySelector("#fullname").value.trim();
        const email = document.querySelector("#email").value.trim();
        const password = document.querySelector("#password").value;
        const confirmPassword = document.querySelector("#confirm-password").value;

        // Remove previous message
        const oldMessage = signupForm.querySelector(".form-message");

        if (oldMessage) {
            oldMessage.remove();
        }

        // Create a new message
        const message = document.createElement("p");
        message.classList.add("form-message");
        message.setAttribute("role", "status");
        message.setAttribute("aria-live", "polite");

        // Validate the form
        if (!fullname || !email || !password || !confirmPassword) {

            message.textContent = "Please complete all fields.";
            message.style.color = "red";

        } else if (!document.querySelector("#email").checkValidity()) {

            message.textContent = "Please enter a valid email address.";
            message.style.color = "red";

        } else if (password.length < 8) {

            message.textContent = "Password must contain at least 8 characters.";
            message.style.color = "red";

        } else if (password !== confirmPassword) {

            message.textContent = "Passwords do not match.";
            message.style.color = "red";

        } else {

            try {

                // Send registration information to the backend
                const result = await apiRequest("/auth/register", {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: fullname,
                        email: email,
                        password: password
                    })
                });

                // Display success message
                message.textContent = "Registration successful! Please sign in.";
                message.style.color = "green";

                signupForm.appendChild(message);

                return;

            } catch (error) {

                message.textContent = error.message;
                message.style.color = "red";

            }

        }

        signupForm.appendChild(message);

    });

}

 // =================================
 // SIGN-IN FORM
 // =================================

const signinForm = document.querySelector("#signin-form");

if (signinForm) {

    signinForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        // Get input values
        const email = document.querySelector("#email").value.trim();
        const password = document.querySelector("#password").value;

        // Remove previous message
        const oldMessage = signinForm.querySelector(".form-message");

        if (oldMessage) {
            oldMessage.remove();
        }

        // Create a new message
        const message = document.createElement("p");

        message.classList.add("form-message");
        message.setAttribute("role", "status");
        message.setAttribute("aria-live", "polite");

        // Validate email and password
        if (!email || !password) {

            message.textContent = "Please enter your email and password.";
            message.style.color = "red";

        } else if (!document.querySelector("#email").checkValidity()) {

            message.textContent = "Please enter a valid email address.";
            message.style.color = "red";

        } else {

            try {

                // Send login information to the backend
                const result = await apiRequest("/auth/login", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })

                });

                // Save the authentication token
                localStorage.setItem("token", result.data.token);

                message.textContent = "Login successful!";
                message.style.color = "green";

                signinForm.appendChild(message);

                // Open the dashboard
                window.location.href = "../dashboard/dashboard-home.html";

                return;

            } catch (error) {

                message.textContent = error.message;
                message.style.color = "red";

            }

        }

        // Display message
        signinForm.appendChild(message);

    });

}


// =================================
// FORGOT PASSWORD
// =================================

const forgotPasswordLink = document.querySelector("#forgot-password");
const resetPasswordSection = document.querySelector("#reset-password-section");
const backToSigninButton = document.querySelector("#back-to-signin");

if (forgotPasswordLink && signinForm && resetPasswordSection && backToSigninButton) {

    forgotPasswordLink.addEventListener("click", function(event) {
        event.preventDefault();

        signinForm.hidden = true;
        resetPasswordSection.hidden = false;
    });

    backToSigninButton.addEventListener("click", function() {

        signinForm.hidden = false;
        resetPasswordSection.hidden = true;

    });

}


 // =================================
 // RESET PASSWORD FORM
 // =================================

const resetPasswordForm = document.querySelector("#reset-password-form");

if (resetPasswordForm) {

    resetPasswordForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const resetEmail = document.querySelector("#reset-email");

        const oldMessage = resetPasswordForm.querySelector(".form-message");

        if (oldMessage) {
            oldMessage.remove();
        }

        const message = document.createElement("p");
        message.classList.add("form-message");

        if (!resetEmail.value.trim()) {

            message.textContent = "Please enter your email address.";
            message.style.color = "red";

        } else if (!resetEmail.checkValidity()) {

            message.textContent = "Please enter a valid email address.";
            message.style.color = "red";

        } else {

            message.textContent = "Your email is valid. Password reset is not connected yet.";
            message.style.color = "green";

        }

        resetPasswordForm.appendChild(message);

    });

}
