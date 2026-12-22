// Select the portfolio blog container
const portfolioBlogs = document.querySelector("#portfolio-blogs");

// Format the blog publication date
function formatBlogDate(dateString) {

    if (!dateString) return "";

    const date = new Date(dateString);

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Function to display blogs in the portfolio
function displayBlogs(blogs) {

    portfolioBlogs.replaceChildren();

    blogs.forEach(function(blog) {

        const blogCard = document.createElement("div");

        blogCard.classList.add("blog-card");

        const blogDate = document.createElement("p");
        blogDate.classList.add("blog-date");
        blogDate.textContent = formatBlogDate(blog.created_at);

        const blogTitle = document.createElement("h3");
        blogTitle.textContent = blog.title;

        const blogDescription = document.createElement("p");
        blogDescription.textContent = blog.description;

        const blogAuthor = document.createElement("p");
        blogAuthor.classList.add("blog-author");
        blogAuthor.textContent = blog.author
            ? `By ${blog.author.name}`
            : "By unknown author";

        blogCard.appendChild(blogDate);
        blogCard.appendChild(blogTitle);

        if (blog.image_url) {
            const blogImage = document.createElement("img");
            blogImage.src = blog.image_url;
            blogImage.alt = blog.title;
            blogCard.appendChild(blogImage);
        }

        blogCard.appendChild(blogDescription);
        blogCard.appendChild(blogAuthor);

        portfolioBlogs.appendChild(blogCard);

    });
}

// Function to retrieve blogs from the backend
async function loadPortfolioBlogs() {

    try {

        const result = await apiRequest("/blogs");

        displayBlogs(result.data);

    } catch (error) {

        portfolioBlogs.textContent =
            `Could not load blogs: ${error.message}`;

    }
}

// Load blogs when the page opens
if (portfolioBlogs) {
    loadPortfolioBlogs();
}


// function for the "Join my community" button
//=============================================

const joinCommunityButton = document.querySelector(".community-button");

function communityButt () {
    window.location.href = "./authentification/signup.html";
}
joinCommunityButton.addEventListener("click", communityButt);

// Mobile navigation menu

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("show");

    const isOpen = navLinks.classList.contains("show");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";
});

// Close the menu after clicking a navigation link

navLinks.querySelectorAll("a").forEach(function (link) {

    link.addEventListener("click", function () {
        navLinks.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        menuToggle.textContent = "☰";
    });

});

// Contact form using EmailJS
//=============================================

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");

const EMAILJS_PUBLIC_KEY = "JWj0KkG5H7BaS8DTk";

emailjs.init({
    publicKey: EMAILJS_PUBLIC_KEY
});

async function sendContactMessage(event) {

    event.preventDefault();

    const submitButton = contactForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    contactStatus.textContent = "";

    try {

        await emailjs.sendForm(
            "service_sms_six-portfoli",
            "template_rl8u8qo",
            contactForm
        );

        contactStatus.textContent =
            "Your message has been sent successfully!";

        contactForm.reset();

    } catch (error) {

        console.error("EmailJS error:", error);

        contactStatus.textContent =
            "Sorry, your message could not be sent. Please try again.";

    }

    submitButton.disabled = false;
    submitButton.textContent = "Submit";
}

if (contactForm) {
    contactForm.addEventListener("submit", sendContactMessage);
}