// ConnectHub Feed Page Client Script

document.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  const authUser = getAuthUser();

  // Redirect to login if unauthenticated
  if (!token || !authUser) {
    window.location.href = 'login.html';
    return;
  }

  // Set current user details in Navbar & Create Post card
  const currentUserAvatarEls = document.querySelectorAll('.current-user-avatar');
  const avatarUrl = getImageUrl(authUser.profilePicture, authUser.name);

  currentUserAvatarEls.forEach((img) => {
    img.src = avatarUrl;
  });

  const profileLinkEl = document.getElementById('nav-profile-link');
  if (profileLinkEl) {
    profileLinkEl.href = `profile.html?id=${authUser._id}`;
  }

  // Load Feed Posts
  loadFeed();

  // Setup Create Post Form & Image Preview
  setupCreatePost();

  // Setup Search Bar
  setupSearch();
});

// Load Feed Posts from Backend
async function loadFeed() {
  const feedContainer = document.getElementById('posts-feed');
  if (!feedContainer) return;

  feedContainer.innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetch(`${API_BASE_URL}/posts`);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to load feed');
    }

    if (!data.posts || data.posts.length === 0) {
      feedContainer.innerHTML = `
        <div class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h3>No posts yet</h3>
          <p>Be the first to share something with the ConnectHub community!</p>
        </div>
      `;
      return;
    }

    const authUser = getAuthUser();
    feedContainer.innerHTML = data.posts
      .map((post) => renderPostCard(post, authUser))
      .join('');
  } catch (error) {
    feedContainer.innerHTML = `<div class="empty-state"><h3>Error</h3><p>${error.message}</p></div>`;
    showToast(error.message, 'error');
  }
}

// Render Individual Post Card
function renderPostCard(post, authUser) {
  const author = post.userId || {};
  const isOwner = authUser && author._id && authUser._id === author._id;
  const isLiked = authUser && post.likes && post.likes.includes(authUser._id);
  const likesCount = post.likes ? post.likes.length : 0;
  const commentsList = post.comments || [];
  const commentsCount = commentsList.length;
  const userAvatar = getImageUrl(author.profilePicture, author.name || 'User');
  const timeAgo = formatTimeAgo(post.createdAt);

  const commentsHtml = commentsList
    .map((comment) => createCommentItemHtml(comment, authUser))
    .join('');

  return `
    <div class="card" id="post-card-${post._id}">
      <div class="post-header">
        <div class="post-user-info">
          <a href="profile.html?id=${author._id}">
            <img src="${userAvatar}" alt="${author.name || 'User'}" class="user-avatar-sm">
          </a>
          <div class="post-user-names">
            <a href="profile.html?id=${author._id}">
              <h4>${escapeHtml(author.name || 'Anonymous')}</h4>
            </a>
            <span>@${escapeHtml(author.username || 'user')}</span>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="post-time">${timeAgo}</span>
          ${
            isOwner
              ? `<button class="delete-btn" onclick="handleDeletePost('${post._id}')" title="Delete Post">
                   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                 </button>`
              : ''
          }
        </div>
      </div>

      ${post.text ? `<div class="post-content">${escapeHtml(post.text)}</div>` : ''}

      ${
        post.image
          ? `<div class="post-image-wrapper">
               <img src="http://localhost:5000${post.image}" alt="Post image" loading="lazy">
             </div>`
          : ''
      }

      <div class="post-stats">
        <span><strong id="like-count-${post._id}">${likesCount}</strong> likes</span>
        <span><strong id="comment-count-${post._id}">${commentsCount}</strong> comments</span>
      </div>

      <div class="post-actions">
        <button class="action-btn ${isLiked ? 'liked' : ''}" id="like-btn-${post._id}" onclick="toggleLike('${post._id}')">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
          <span id="like-text-${post._id}">${isLiked ? 'Liked' : 'Like'}</span>
        </button>
        
        <button class="action-btn" onclick="toggleComments('${post._id}')">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          Comment
        </button>
      </div>

      <!-- Comments Section -->
      <div class="comments-section" id="comments-section-${post._id}" style="display: none;">
        <form class="add-comment-box" onsubmit="submitComment(event, '${post._id}')">
          <input type="text" class="form-control" id="comment-input-${post._id}" placeholder="Write a comment..." required>
          <button type="submit" class="btn btn-primary btn-sm">Post</button>
        </form>

        <div class="comment-list" id="comment-list-${post._id}">
          ${commentsHtml}
        </div>
      </div>
    </div>
  `;
}

// Setup Create Post Event Handlers
function setupCreatePost() {
  const postForm = document.getElementById('create-post-form');
  const fileInput = document.getElementById('post-image-input');
  const previewContainer = document.getElementById('image-preview-container');
  const previewImage = document.getElementById('image-preview');
  const removeImageBtn = document.getElementById('remove-image-btn');

  if (!postForm) return;

  // Handle Image File Selection Preview
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          previewImage.src = event.target.result;
          previewContainer.style.display = 'inline-block';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Remove Selected Image
  if (removeImageBtn) {
    removeImageBtn.addEventListener('click', () => {
      fileInput.value = '';
      previewContainer.style.display = 'none';
      previewImage.src = '';
    });
  }

  // Form Submit Handler
  postForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = getToken();
    if (!token) {
      showToast('Please login first', 'error');
      return;
    }

    const textInput = document.getElementById('post-text-input');
    const text = textInput.value.trim();
    const imageFile = fileInput.files[0];

    if (!text && !imageFile) {
      showToast('Post cannot be empty. Enter text or choose an image.', 'error');
      return;
    }

    const formData = new FormData();
    if (text) formData.append('text', text);
    if (imageFile) formData.append('image', imageFile);

    const submitBtn = postForm.querySelector('button[type="submit"]');

    try {
      submitBtn.disabled = true;
      submitBtn.innerText = 'Publishing...';

      const res = await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to create post');
      }

      showToast('Post published successfully!', 'success');

      // Clear input fields
      textInput.value = '';
      fileInput.value = '';
      if (previewContainer) previewContainer.style.display = 'none';

      // Reload feed
      loadFeed();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerText = 'Post';
    }
  });
}

// Like / Unlike Post Handler
async function toggleLike(postId) {
  const token = getToken();
  if (!token) {
    showToast('Please login to like posts', 'error');
    return;
  }

  const likeBtn = document.getElementById(`like-btn-${postId}`);
  const isLiked = likeBtn.classList.contains('liked');
  const endpoint = isLiked ? `/posts/unlike/${postId}` : `/posts/like/${postId}`;

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Action failed');
    }

    // Update UI state
    const countEl = document.getElementById(`like-count-${postId}`);
    const textEl = document.getElementById(`like-text-${postId}`);

    if (countEl) countEl.innerText = data.likesCount;

    if (isLiked) {
      likeBtn.classList.remove('liked');
      if (textEl) textEl.innerText = 'Like';
      likeBtn.querySelector('svg').setAttribute('fill', 'none');
    } else {
      likeBtn.classList.add('liked');
      if (textEl) textEl.innerText = 'Liked';
      likeBtn.querySelector('svg').setAttribute('fill', 'currentColor');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Delete Post Handler
async function handleDeletePost(postId) {
  const token = getToken();
  if (!token) return;

  if (!confirm('Are you sure you want to delete this post?')) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to delete post');
    }

    const card = document.getElementById(`post-card-${postId}`);
    if (card) {
      card.remove();
    }

    showToast('Post deleted successfully', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Search Users Feature
function setupSearch() {
  const searchInput = document.getElementById('search-user-input');
  const searchResults = document.getElementById('search-results');

  if (!searchInput || !searchResults) return;

  let debounceTimer;

  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    const query = e.target.value.trim();

    if (!query) {
      searchResults.style.display = 'none';
      searchResults.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/users/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();

        if (data.users && data.users.length > 0) {
          searchResults.innerHTML = data.users
            .map(
              (user) => `
            <div class="search-result-item" onclick="window.location.href='profile.html?id=${user._id}'">
              <img src="${getImageUrl(user.profilePicture, user.name)}" alt="${user.name}">
              <div>
                <div style="font-weight: 700; font-size: 0.9rem;">${escapeHtml(user.name)}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">@${escapeHtml(user.username)}</div>
              </div>
            </div>
          `
            )
            .join('');
          searchResults.style.display = 'block';
        } else {
          searchResults.innerHTML = `<div style="padding: 12px; font-size: 0.85rem; color: var(--text-muted); text-align: center;">No users found</div>`;
          searchResults.style.display = 'block';
        }
      } catch (error) {
        console.error('Search error:', error);
      }
    }, 300);
  });

  // Hide search dropdown on click outside
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
      searchResults.style.display = 'none';
    }
  });
}
