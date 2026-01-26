

const API = "http://localhost:3000";

/* =======================
   AUTO INCREMENT ID
======================= */
async function getNextId(resource) {
  const res = await fetch(`${API}/${resource}`);
  const data = await res.json();

  if (data.length === 0) return "1";

  const maxId = Math.max(...data.map(i => Number(i.id)));
  return String(maxId + 1);
}

/* =======================
   POSTS
======================= */

// READ posts (hiển thị cả post xoá mềm)
async function loadPosts() {
  const res = await fetch(`${API}/posts`);
  const posts = await res.json();

  const ul = document.getElementById("postList");
  ul.innerHTML = "";

  posts.forEach(p => {
    const li = document.createElement("li");
    li.className = p.isDeleted ? "deleted" : "";

    li.innerHTML = `
      ${p.title} - ${p.views} views
      <button onclick="softDeletePost('${p.id}')">Delete</button>
    `;
    ul.appendChild(li);
  });
}

// CREATE post (ID tự tăng, không nhập ID)
async function createPost() {
  const title = document.getElementById("title").value;
  const views = document.getElementById("views").value;

  const id = await getNextId("posts");

  await fetch(`${API}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id,
      title,
      views: Number(views),
      isDeleted: false
    })
  });

  loadPosts();
}

// SOFT DELETE post
async function softDeletePost(id) {
  await fetch(`${API}/posts/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isDeleted: true })
  });

  loadPosts();
}

/* =======================
   COMMENTS (CRUD)
======================= */

// READ comments
async function loadComments() {
  const res = await fetch(`${API}/comments`);
  const comments = await res.json();

  const ul = document.getElementById("commentList");
  ul.innerHTML = "";

  comments.forEach(c => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${c.text} (Post ${c.postId})
      <button onclick="editComment('${c.id}', '${c.text}')">Edit</button>
      <button onclick="deleteComment('${c.id}')">Delete</button>
    `;
    ul.appendChild(li);
  });
}

// CREATE comment
async function createComment() {
  const text = document.getElementById("commentText").value;
  const postId = document.getElementById("commentPostId").value;

  const id = await getNextId("comments");

  await fetch(`${API}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, text, postId })
  });

  loadComments();
}

// UPDATE comment
async function updateComment(id, newText) {
  await fetch(`${API}/comments/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: newText })
  });

  loadComments();
}

// helper: prompt để sửa comment (UI đơn giản)
function editComment(id, oldText) {
  const newText = prompt("Edit comment:", oldText);
  if (newText !== null && newText.trim() !== "") {
    updateComment(id, newText);
  }
}

// DELETE comment (xoá cứng)
async function deleteComment(id) {
  await fetch(`${API}/comments/${id}`, {
    method: "DELETE"
  });

  loadComments();
}

loadPosts();
loadComments();
