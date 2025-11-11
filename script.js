//2.A
function fetchUserProfile(userId) {
  return new Promise((resolve) => { 
    setTimeout(() => { 
      const user = { 
        id: userId,
        name: "Abeer Rashid",
        email: "rashid.abeer@icloud.com",
        username: "AbeerRashid"
      };
      resolve(user);
    }, 1000);
  });
}


// 2.B
function fetchUserPosts(userId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const posts = [
        { postId: 1, userId, title: "Post 1", content: "This is the content of post 1." },
        { postId: 2, userId, title: "Post 2", content: "This is the content of post 2." },
        { postId: 3, userId, title: "Post 3", content: "This is the content of post 3." },
      ];
      resolve(posts);
    }, 1500);
  });
}

// 2.C + 4.F
function fetchPostComments(postId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.3) {
        reject(new Error("Failed to fetch comments"));
        return;
      }
      const comments = [
        { commentId: 1, postId, username: "UserA", content: "Great post!" },
        { commentId: 2, postId, username: "UserB", content: "Thanks for sharing." },
        { commentId: 3, postId, username: "UserC", content: "Very informative." },
      ];
      resolve(comments);
    }, 2000);
  });
}
// 3.D Sequential
async function fetchDataSequentially(userId) {
  console.log("Starting sequential fetch...");
  const startTime = Date.now();

  try {
    const user = await fetchUserProfile(userId);
    console.log("User profile retrieved");

    const posts = await fetchUserPosts(userId);
    console.log("Posts retrieved");

    const postsWithComments = [];
    for (const post of posts) {
      try {
        const comments = await fetchPostComments(post.postId);
        console.log(`Comments retrieved for post ${post.postId}`);
        postsWithComments.push({ ...post, comments });
      } catch (error) {
        console.error(`Error fetching comments for post ${post.postId}:`, error.message);
        postsWithComments.push({ ...post, comments: [] });
      }
    }

    const endTime = Date.now();
    console.log(`Sequential fetch took ${endTime - startTime}ms`);

    return { user, posts: postsWithComments, duration: `${endTime - startTime}ms` };
  } catch (error) {
    console.error("Error in sequential fetch:", error.message);
    return { mode: "sequential", error: error.message };
  }
}

// 3.E Parallel
async function fetchDataInParallel(userId) {
  console.log("Starting parallel fetch...");
  const startTime = Date.now();

  try {
    const [user, posts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);
    console.log("User profile and posts retrieved simultaneously");

    const commentsPromises = posts.map(post =>
      fetchPostComments(post.postId)
        .then(comments => ({ ...post, comments }))
        .catch(error => {
          console.error(`Error fetching comments for post ${post.postId}:`, error.message);
          return { ...post, comments: [] };
        })
    );

    const postsWithComments = await Promise.all(commentsPromises);

    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);

    return { user, posts: postsWithComments, duration: `${endTime - startTime}ms` };
  } catch (error) {
    console.error("Error in parallel fetch:", error.message);
    return { mode: "parallel", error: error.message };
  }
}

// 5.H
async function getUserContent(userId) {
  console.log("=== Fetching all user content ===");

  try {
    // Step 1: Fetch user profile
    const user = await fetchUserProfile(userId);
    console.log("Step 1: User profile retrieved -", user.name);

    // Step 2: Fetch user's posts
    const posts = await fetchUserPosts(userId);
    console.log("Step 2: Posts retrieved -", posts.length);

    // Step 3: Fetch comments for all posts
    const commentsPromises = posts.map(post => fetchPostComments(post.postId));
    const commentsResults = await Promise.allSettled(commentsPromises);

    const postsWithComments = posts.map((post, index) => {
      const res = commentsResults[index];
      if (res.status === "fulfilled") {
        return { ...post, comments: res.value };
      } else {
        console.error(`Failed to fetch comments for post ${post.postId}`);
        return { ...post, comments: [] };
      }
    });

    console.log("Step 3: Comments retrieved");

    // Step 4: Combine all data
    const allContent = { user, posts: postsWithComments };
    return allContent;

  } catch (error) {
    console.error("Failed to fetch user content:", error.message);
    throw error;
  }
}

// Part 6: Task I
document.getElementById("sequentialFetch").addEventListener("click", async () => {
  const data = await fetchDataSequentially(1);
  displayResults(data, document.getElementById("output"));
});

document.getElementById("parallelFetch").addEventListener("click", async () => {
  const data = await fetchDataInParallel(1);
  displayResults(data, document.getElementById("results"));
});

// Part 7
function displayResults(data, container) {
  container.innerHTML = "";

  if (!data || data.error) {
    container.textContent = "Error fetching data.";
    return;
  }

  let html = `
    <h2>User: ${data.user.name} (${data.user.username})</h2>
    <p>Email: ${data.user.email}</p>
    ${data.duration ? `<p>Duration: ${data.duration}</p>` : ""}
  `;

  data.posts.forEach(post => {
    html += `
      <div>
        <h3>${post.title}</h3>
        <p>${post.content}</p>
        <ul>
          ${
            post.comments && post.comments.length > 0
              ? post.comments.map(c => `<li>${c.username}: ${c.content}</li>`).join("")
              : "<li>⚠️ No comments available.</li>"
          }
        </ul>
      </div>
    `;
  });

  container.innerHTML = html;
}
