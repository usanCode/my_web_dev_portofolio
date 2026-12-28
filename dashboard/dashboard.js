

// Select the add blog form
const addBlogForm = document.querySelector("#add-blog-form");
// Store the logged-in user
let currentUser = null;

if (addBlogForm) {

    // Select the form fields
    const blogTitle = document.querySelector("#blog-title");
    const blogImage = document.querySelector("#blog-image");
    const blogContent = document.querySelector("#blog-content");

    // Get the existing image preview container
    const currentBlogImage = document.querySelector("#current-blog-image");

   // Get the blog ID from the page URL
   const urlParams = new URLSearchParams(window.location.search);
   const blogId = urlParams.get("edit");

  // Store the existing image URL
   let existingImageUrl = null;
     // Function to add a blog
    async function addBlog(event) {
         event.preventDefault();
       // Require an image when creating a new blog
        if (!blogId && blogImage.files.length === 0) {
            alert("Please select an image for your blog.");
            return;
          }

    // Find the submit button
    const submitButton = addBlogForm.querySelector(
        'button[type="submit"]'
    );

    // Stop repeated submissions
    if (submitButton.disabled) {
        return;
    }

    // Disable the button immediately
    submitButton.disabled = true;
    submitButton.textContent = blogId ? "Updating..." : "Publishing...";

    // Create FormData to send the blog information
    const formData = new FormData();

    formData.append("title", blogTitle.value);
    formData.append("description", blogContent.value);

    // Add the selected image
    if (blogImage.files.length > 0) {
        formData.append("image", blogImage.files[0]);
    }

    try {

       // Send the blog to the backend
let result;

if (blogId) {

    // Update the existing blog
    result = await apiRequest(`/blogs/${blogId}`, {
        method: "PUT",
        body: formData
    });

} else {

    // Create a new blog
    result = await apiRequest("/blogs", {
        method: "POST",
        body: formData
    });

}

        alert(result.message);

        // Go to the dashboard blogs page
        window.location.href = "dashboard-blogs.html";

    } catch (error) {

        alert(error.message);

    } finally {

        // Re-enable the button if the request fails
        submitButton.disabled = false;
        submitButton.textContent = blogId ? "Update blog" : "Submit";

    }
}

// Function to load a blog for editing
async function loadBlogForEditing() {

    try {

        // Retrieve the selected blog from the backend
        const result = await apiRequest(`/blogs/${blogId}`);

        const blog = result.data;

        // Fill the form with the existing blog information
        blogTitle.value = blog.title;
        blogContent.value = blog.description;

        // Store the existing image URL
        existingImageUrl = blog.image_url;

        // Display the existing image
        if (existingImageUrl) {

            const image = document.createElement("img");

            image.src = existingImageUrl;
            image.alt = "Current blog image";
            image.style.maxWidth = "200px";

            currentBlogImage.appendChild(image);

        }

        // Change the page heading
        document.querySelector(".add-blog-section h2").textContent =
            "Edit blog";

        // Change the submit button text
        addBlogForm.querySelector('button[type="submit"]').textContent =
            "Update blog";

    } catch (error) {

        alert(error.message);

    }

}

// Load the blog only when an edit ID exists
if (blogId) {
    loadBlogForEditing();
}

// Call the function when the form is submitted
addBlogForm.addEventListener("submit", addBlog);

} // End of the addBlogForm condition


// =========================================
// DISPLAY BLOGS IN THE DASHBOARD USING API
// =========================================

// Select the blogs table body
const blogsList = document.querySelector("#blogs-list");

// Format the publication date
function formatBlogDate(dateString) {

    if (!dateString) {
        return "";
    }

    const date = new Date(dateString);

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


// Function to display blogs in the dashboard
function displayBlogs(blogs) {

    blogsList.replaceChildren();

    blogs.forEach(function(blog) {

        const row = document.createElement("tr");

        // Display the blog title
        const titleCell = document.createElement("td");
        titleCell.textContent = blog.title;

        // Display the publication date
        const dateCell = document.createElement("td");
        dateCell.textContent = formatBlogDate(blog.created_at);

        // Create the actions column
        const actionsCell = document.createElement("td");
        actionsCell.classList.add("actions");

        const actionButtons = document.createElement("div");
        actionButtons.classList.add("action-buttons");

        // Create the Edit button
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.classList.add("edit-btn");
        editButton.setAttribute("aria-label", "Edit blog");

        const editImage = document.createElement("img");
        editImage.src = "../images/edit_5370394.png";
        editImage.alt = "Edit blog icon";

        editButton.appendChild(editImage);

        // Open the add blog page to edit this blog
        editButton.addEventListener("click", function() {

        window.location.href = `dashboard-add-a-blog.html?edit=${blog.id}`;

         });

        // Create the Delete button
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-btn");
        deleteButton.setAttribute("aria-label", "Delete blog");

        const deleteImage = document.createElement("img");
        deleteImage.src = "../images/trash_5165608.png";
        deleteImage.alt = "Delete blog icon";

        deleteButton.appendChild(deleteImage);

        // Delete the selected blog
deleteButton.addEventListener("click", async function() {

    // Ask for confirmation
    const confirmed = confirm(
        `Are you sure you want to delete "${blog.title}"?`
    );

    if (!confirmed) {
        return;
    }

    try {

        // Send a delete request to the backend
        const result = await apiRequest(`/blogs/${blog.id}`, {
            method: "DELETE"
        });

        alert(result.message);

        // Refresh the dashboard blog list
        await loadDashboardBlogs(currentUser);

    } catch (error) {

        alert(error.message);

    }

});

        // Add buttons to the table row
        actionButtons.appendChild(editButton);
        actionButtons.appendChild(deleteButton);

        actionsCell.appendChild(actionButtons);

        row.appendChild(titleCell);
        row.appendChild(dateCell);
        row.appendChild(actionsCell);

        blogsList.appendChild(row);

    });

}


// Function to retrieve the logged-in user's blogs
async function loadDashboardBlogs(user) {

    // Stop if this page has no blogs table
    if (!blogsList) {
        return;
    }

    try {

        // Retrieve all blogs from the backend
        const result = await apiRequest("/blogs");

        // Keep only blogs belonging to the logged-in user
        const ownBlogs = result.data.filter(function(blog) {

            return String(blog.author_id) === String(user.id);

        });

        // Display the user's blogs
        displayBlogs(ownBlogs);

    } catch (error) {

        blogsList.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 3;
        cell.textContent = `Could not load blogs: ${error.message}`;

        row.appendChild(cell);
        blogsList.appendChild(row);

    }

}



// =======================================
// PART 2: DISPLAY BLOGS IN THE PORTFOLIO
// =======================================

// Select the portfolio blog container
const portfolioBlogs = document.querySelector("#portfolio-blogs");


// Function to display blogs in the portfolio
async function displayPortfolioBlogs() {

    try {

        // Get blogs from the backend
        const result = await apiRequest("/blogs");

        const savedBlogs = result.data;

        // Display each blog
        savedBlogs.forEach(function(blog) {

            const blogCard = document.createElement("div");

            blogCard.classList.add("blog-card");

            blogCard.innerHTML = `
                <img src="${blog.image_url}" alt="${blog.title}">
                <p class="blog-date">${blog.created_at || ""}</p>
                <h3>${blog.title}</h3>
                <p>${blog.description}</p>
            `;

            portfolioBlogs.appendChild(blogCard);

        });

    } catch (error) {

        console.error("Could not load portfolio blogs:", error);

    }

}


// Call the display function
if (portfolioBlogs) {
    displayPortfolioBlogs();
}

// =========================================
// PROFILE MENU AND LOGOUT
// =========================================

// Select the profile button and dropdown menu
const profileButton = document.querySelector("#profile-button");
const profileMenu = document.querySelector("#profile-menu");
const logoutButton = document.querySelector("#logout-button");

// Open and close the profile menu
if (profileButton && profileMenu) {

    profileButton.addEventListener("click", function() {

        const menuIsHidden = profileMenu.hidden;

        profileMenu.hidden = !menuIsHidden;

        profileButton.setAttribute("aria-expanded", menuIsHidden);

    });

}

// Log out the user
if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        localStorage.removeItem("token");

        // Redirect to the sign-in page
        window.location.href = "../authentification/signin.html";

    });

}


// =========================================
// CHECK LOGIN AND DISPLAY USER NAME
// =========================================

async function initializeDashboard() {

    // Check whether the user is authenticated
    currentUser = await checkAuth();

    // Stop if the user is not authenticated
    if (!currentUser) {
    return;
     }

    // Find the welcome message
    const welcomeMessage = document.querySelector(
        ".dashboard-welcome p"
    );

    // Display the name of the logged-in user
    if (welcomeMessage) {
        welcomeMessage.textContent = `Welcome back, ${currentUser.name}`;
    }
    // Load the logged-in user's blogs
       await loadDashboardBlogs(currentUser);

}

// Run the authentication check when the dashboard loads
initializeDashboard();
