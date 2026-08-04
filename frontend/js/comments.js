// ConnectHub Comments Client Logic

// Toggle comments accordion/section for a post
function toggleComments(postId) {
  const commentsSection = document.getElementById(`comments-section-${postId}`);
  if (!commentsSection) return;

  if (commentsSection.style.display === 'none' || !commentsSection.style.display) {
    commentsSection.style.display = 'block';
  } else {
    commentsSection.style.display = 'none';
  }
}

// Add a comment to a post
async function submitComment(event, postId) {
  event.preventDefault();

  const token = getToken();
  if (!token) {
    showToast('Please login to comment', 'error');
    window.location.href = 'login.html';
    return;
  }

  const inputEl = document.getElementById(`comment-input-${postId}`);
  const commentText = inputEl.value.trim();

  if (!commentText) {
    showToast('Comment cannot be empty', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/comments/${postId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ comment: commentText })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to add comment');
    }

    inputEl.value = '';

    // Update comment counter UI
    const countEl = document.getElementById(`comment-count-${postId}`);
    if (countEl) {
      countEl.innerText = data.totalComments;
    }

    // Append new comment to comment list UI
    const listEl = document.getElementById(`comment-list-${postId}`);
    if (listEl) {
      const authUser = getAuthUser();
      const newCommentObj = data.comment;
      
      const commentHtml = createCommentItemHtml(newCommentObj, authUser);
      listEl.insertAdjacentHTML('afterbegin', commentHtml);
    }

    showToast('Comment added', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Delete a comment
async function deleteComment(commentId, postId) {
  const token = getToken();
  if (!token) {
    showToast('Please login', 'error');
    return;
  }

  if (!confirm('Are you sure you want to delete this comment?')) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to delete comment');
    }

    // Remove element from DOM
    const itemEl = document.getElementById(`comment-item-${commentId}`);
    if (itemEl) {
      itemEl.remove();
    }

    // Update counter
    const countEl = document.getElementById(`comment-count-${postId}`);
    if (countEl) {
      countEl.innerText = data.totalComments;
    }

    showToast('Comment deleted', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Helper function to build Comment HTML item
function createCommentItemHtml(commentObj, authUser) {
  const user = commentObj.userId || {};
  const isOwner = authUser && user._id && authUser._id === user._id;
  const avatarUrl = getImageUrl(user.profilePicture, user.name || 'User');
  const timeAgo = formatTimeAgo(commentObj.createdAt);

  return `
    <div class="comment-item" id="comment-item-${commentObj._id}">
      <a href="profile.html?id=${user._id}">
        <img src="${avatarUrl}" alt="${user.name || 'User'}" class="user-avatar-sm" style="width: 32px; height: 32px;">
      </a>
      <div class="comment-content">
        <div class="comment-header">
          <a href="profile.html?id=${user._id}" class="comment-user-name">${user.name || 'Anonymous'}</a>
          <span class="comment-time">${timeAgo}</span>
        </div>
        <div class="comment-text">${escapeHtml(commentObj.comment)}</div>
      </div>
      ${
        isOwner
          ? `<button class="delete-btn" onclick="deleteComment('${commentObj._id}', '${commentObj.postId}')" title="Delete Comment">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
             </button>`
          : ''
      }
    </div>
  `;
}

// Helper to escape HTML and prevent XSS
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
