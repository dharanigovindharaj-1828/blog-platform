const API_URL = "http://localhost:5000/api";


// ==================================================
// REGISTER
// ==================================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {

            const response = await fetch(`${API_URL}/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })

            });

            const data = await response.json();

            document.getElementById("message").textContent =
                data.message;

            if (response.ok) {

                registerForm.reset();

                setTimeout(function () {
                    window.location.href = "login.html";
                }, 1000);
            }

        } catch (error) {

            document.getElementById("message").textContent =
                "Server connection failed";

        }

    });

}


// ==================================================
// LOGIN
// ==================================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value;

        const password =
            document.getElementById("loginPassword").value;

        try {

            const response = await fetch(`${API_URL}/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            document.getElementById("loginMessage").textContent =
                data.message;

            if (response.ok) {

                localStorage.setItem(
                    "token",
                    data.token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                setTimeout(function () {

                    window.location.href = "index.html";

                }, 1000);

            }

        } catch (error) {

            document.getElementById("loginMessage").textContent =
                "Server connection failed";

        }

    });

}


// ==================================================
// LOGIN CHECK
// ==================================================

const token = localStorage.getItem("token");

const currentPage =
    window.location.pathname;


if (
    !token &&
    (
        currentPage.includes("index.html") ||
        currentPage.includes("create-post.html") ||
        currentPage.includes("post.html")
    )
) {

    window.location.href = "login.html";

}


// ==================================================
// SHOW USER NAME
// ==================================================

const welcomeUser =
    document.getElementById("welcomeUser");

if (welcomeUser) {

    const user =
        JSON.parse(localStorage.getItem("user"));

    if (user) {

        welcomeUser.textContent =
            `Welcome, ${user.name}`;

    }

}


// ==================================================
// LOGOUT
// ==================================================

const logoutBtn =
    document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", function () {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        window.location.href =
            "login.html";

    });

}


// ==================================================
// LOAD ALL POSTS
// ==================================================

const postsContainer =
    document.getElementById("postsContainer");

if (postsContainer) {

    loadPosts();

}


async function loadPosts() {

    try {

        const response =
            await fetch(`${API_URL}/posts`);

        const posts =
            await response.json();

        postsContainer.innerHTML = "";


        if (posts.length === 0) {

            postsContainer.innerHTML =
                "<p>No blog posts available.</p>";

            return;

        }


        posts.forEach(function (post) {

            const postCard =
                document.createElement("div");

            postCard.className =
                "post-card";


            postCard.innerHTML = `

                <h2>${post.title}</h2>

                <p class="author">
                    By ${post.author}
                </p>

                <p>
                    ${post.content.substring(0, 150)}
                    ${post.content.length > 150 ? "..." : ""}
                </p>

                <a href="post.html?id=${post.id}">
                    Read More →
                </a>

            `;


            postsContainer.appendChild(postCard);

        });

    } catch (error) {

        postsContainer.innerHTML =
            "<p>Failed to load posts.</p>";

    }

}


// ==================================================
// CREATE POST
// ==================================================

const createPostForm =
    document.getElementById("createPostForm");

if (createPostForm) {

    createPostForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const title =
                document.getElementById("postTitle").value;

            const content =
                document.getElementById("postContent").value;


            try {

                const response =
                    await fetch(`${API_URL}/posts`, {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`

                        },

                        body: JSON.stringify({
                            title,
                            content
                        })

                    });


                const data =
                    await response.json();


                document.getElementById(
                    "postMessage"
                ).textContent =
                    data.message;


                if (response.ok) {

                    createPostForm.reset();


                    setTimeout(function () {

                        window.location.href =
                            "index.html";

                    }, 1000);

                }

            } catch (error) {

                document.getElementById(
                    "postMessage"
                ).textContent =
                    "Failed to create post.";

            }

        }
    );

}


// ==================================================
// LOAD SINGLE POST
// ==================================================

const singlePost =
    document.getElementById("singlePost");

if (singlePost) {

    loadSinglePost();

}


async function loadSinglePost() {

    const params =
        new URLSearchParams(
            window.location.search
        );


    const postId =
        params.get("id");


    if (!postId) {

        singlePost.innerHTML =
            "<p>Post ID not found.</p>";

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}`
            );


        const post =
            await response.json();


        if (!response.ok) {

            singlePost.innerHTML =
                `<p>${post.message}</p>`;

            return;

        }


        // Display post

        singlePost.innerHTML = `

            <article class="single-post">

                <h1>${post.title}</h1>

                <p class="author">
                    By ${post.author}
                </p>

                <p class="post-content">
                    ${post.content}
                </p>

                <div id="postActions"></div>

            </article>

        `;


        // Show Edit/Delete buttons

        showPostActions(post);


        // Show comments

        displayComments(post.comments);


    } catch (error) {

        singlePost.innerHTML =
            "<p>Failed to load post.</p>";

    }

}


// ==================================================
// EDIT / DELETE BUTTONS
// ==================================================

function showPostActions(post) {

    const postActions =
        document.getElementById("postActions");


    if (!postActions) {
        return;
    }


    const currentUser =
        JSON.parse(
            localStorage.getItem("user")
        );


    if (!currentUser) {
        return;
    }


    // Check post owner

    if (post.userId !== currentUser.id) {
        return;
    }


    postActions.innerHTML = `

        <div class="post-buttons">

            <button id="editPostBtn">
                ✏️ Edit Post
            </button>

            <button
                id="deletePostBtn"
                class="delete-btn"
            >
                🗑️ Delete Post
            </button>

        </div>

    `;


    // Edit

    document
        .getElementById("editPostBtn")
        .addEventListener(
            "click",
            function () {

                editPost(post);

            }
        );


    // Delete

    document
        .getElementById("deletePostBtn")
        .addEventListener(
            "click",
            function () {

                deletePost(post.id);

            }
        );

}


// ==================================================
// EDIT POST
// ==================================================

async function editPost(post) {

    const newTitle =
        prompt(
            "Enter new title:",
            post.title
        );


    if (newTitle === null) {
        return;
    }


    const newContent =
        prompt(
            "Enter new content:",
            post.content
        );


    if (newContent === null) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${post.id}`,
                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body: JSON.stringify({

                        title: newTitle,

                        content: newContent

                    })

                }
            );


        const data =
            await response.json();


        if (response.ok) {

            alert(
                "Post updated successfully!"
            );

            loadSinglePost();

        } else {

            alert(data.message);

        }

    } catch (error) {

        alert(
            "Failed to update post."
        );

    }

}


// ==================================================
// DELETE POST
// ==================================================

async function deletePost(postId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this post?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}`,
                {

                    method: "DELETE",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`

                    }

                }
            );


        const data =
            await response.json();


        if (response.ok) {

            alert(
                "Post deleted successfully!"
            );


            window.location.href =
                "index.html";

        } else {

            alert(data.message);

        }

    } catch (error) {

        alert(
            "Failed to delete post."
        );

    }

}


// ==================================================
// DISPLAY COMMENTS
// ==================================================

function displayComments(comments) {

    const commentsContainer =
        document.getElementById(
            "commentsContainer"
        );


    if (!commentsContainer) {
        return;
    }


    commentsContainer.innerHTML = "";


    if (!comments || comments.length === 0) {

        commentsContainer.innerHTML =
            "<p>No comments yet. Be the first to comment!</p>";

        return;

    }


    comments.forEach(function (comment) {

        const commentBox =
            document.createElement("div");


        commentBox.className =
            "comment-box";


        commentBox.innerHTML = `

            <h4>${comment.author}</h4>

            <p>${comment.text}</p>

        `;


        commentsContainer.appendChild(
            commentBox
        );

    });

}


// ==================================================
// ADD COMMENT
// ==================================================

const commentForm =
    document.getElementById("commentForm");


if (commentForm) {

    commentForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const postId =
                new URLSearchParams(
                    window.location.search
                ).get("id");


            const text =
                document.getElementById(
                    "commentText"
                ).value;


            const currentToken =
                localStorage.getItem(
                    "token"
                );


            if (!currentToken) {

                document.getElementById(
                    "commentMessage"
                ).textContent =
                    "Please login to comment.";

                return;

            }


            try {

                const response =
                    await fetch(
                        `${API_URL}/posts/${postId}/comments`,
                        {

                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    `Bearer ${currentToken}`

                            },

                            body: JSON.stringify({
                                text
                            })

                        }
                    );


                const data =
                    await response.json();


                document.getElementById(
                    "commentMessage"
                ).textContent =
                    data.message;


                if (response.ok) {

                    commentForm.reset();

                    loadSinglePost();

                }

            } catch (error) {

                document.getElementById(
                    "commentMessage"
                ).textContent =
                    "Failed to add comment.";

            }

        }
    );

}