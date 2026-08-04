// ConnectHub Profile Page Client Script

document.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  const authUser = getAuthUser();

  if (!token || !authUser) {
    window.location.href = 'login.html';
    return;
  }

  // Determine target profile ID from URL search params (default to logged-in user if missing)
  const urlParams = new URLSearchParams(window.location.search);
  const profileUserId = urlParams.get('id') || authUser._id;

  // Set navbar avatar
  const currentUserAvatarEls = document.querySelectorAll('.current-user-avatar');
  const avatarUrl = getImageUrl(authUser.profilePicture, authUser.name);
  currentUserAvatarEls.forEach((img) => (img.src = avatarUrl));

  const profileLinkEl = document.getElementById('nav-profile-link');
  if (profileLinkEl) {
    profileLinkEl.href = `profile.html?id=${authUser._id}`;
  }

  // Load Profile Details & User Posts
  loadUserProfile(profileUserId);
  loadUserPosts(profileUserId);

  // Setup Edit Profile Modal Event Listeners
  setupEditProfileModal();

  // Setup Search Bar
  setupSearch();
});

// Load User Profile Data
async function loadUserProfile(userId) {
  const token = getToken();
  const authUser = getAuthUser();

  try {
    const res = await fetch(`${API_BASE_URL}/users/profile/${userId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to load profile');
    }

    const user = data.user;
    const isSelf = authUser && authUser._id === user._id;

    // Render Profile UI
    document.getElementById('profile-name').innerText = user.name;
    document.getElementById('profile-username').innerText = `@${user.username}`;
    document.getElementById('profile-bio').innerText = user.bio || 'No bio added yet.';
    document.getElementById('profile-avatar').src = getImageUrl(user.profilePicture, user.name);

    document.getElementById('stat-posts-count').innerText = user.totalPosts || 0;
    document.getElementById('stat-followers-count').innerText = user.followersCount || 0;
    document.getElementById('stat-following-count').innerText = user.followingCount || 0;

    const actionContainer = document.getElementById('profile-action-btn-container');

    if (isSelf) {
      actionContainer.innerHTML = `
        <button class="btn btn-secondary" onclick="openEditProfileModal()">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          Edit Profile
        </button>
      `;
    } else {
      const isFollowing = user.isFollowing;
      actionContainer.innerHTML = `
        <button class="btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}" id="follow-toggle-btn" onclick="toggleFollow('${user._id}', ${isFollowing})">
          ${isFollowing ? 'Unfollow' : 'Follow'}
        </button>
      `;
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Load Posts for Target User Profile
async function loadUserPosts(userId) {
  const container = document.getElementById('user-posts-feed');
  if (!container) return;

  container.innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetch(`${API_BASE_URL}/posts/user/${userId}`);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to load posts');
    }

    if (!data.posts || data.posts.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No posts yet</h3>
          <p>This user hasn't posted anything so far.</p>
        </div>
      `;
      return;
    }

    const authUser = getAuthUser();
    container.innerHTML = data.posts.map((post) => renderPostCard(post, authUser)).join('');
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><h3>Error</h3><p>${error.message}</p></div>`;
  }
}

// Toggle Follow / Unfollow User
async function toggleFollow(targetUserId, isCurrentlyFollowing) {
  const token = getToken();
  if (!token) return;

  const btn = document.getElementById('follow-toggle-btn');
  const endpoint = isCurrentlyFollowing
    ? `/users/unfollow/${targetUserId}`
    : `/users/follow/${targetUserId}`;

  try {
    btn.disabled = true;
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Follow action failed');
    }

    showToast(data.message, 'success');

    // Reload profile stats
    loadUserProfile(targetUserId);
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

// Open Edit Profile Modal
function openEditProfileModal() {
  const modal = document.getElementById('edit-profile-modal');
  const authUser = getAuthUser();

  if (!modal || !authUser) return;

  document.getElementById('edit-name-input').value = authUser.name || '';
  document.getElementById('edit-bio-input').value = authUser.bio || '';
  document.getElementById('edit-avatar-preview').src = getImageUrl(authUser.profilePicture, authUser.name);

  modal.classList.add('active');
}

// Close Edit Profile Modal
function closeEditProfileModal() {
  const modal = document.getElementById('edit-profile-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

// Setup Modal Submit Listener & File Preview
function setupEditProfileModal() {
  const modalForm = document.getElementById('edit-profile-form');
  const avatarInput = document.getElementById('edit-avatar-input');
  const avatarPreview = document.getElementById('edit-avatar-preview');

  if (avatarInput && avatarPreview) {
    avatarInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          avatarPreview.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (modalForm) {
    modalForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const token = getToken();
      if (!token) return;

      const name = document.getElementById('edit-name-input').value.trim();
      const bio = document.getElementById('edit-bio-input').value.trim();
      const avatarFile = avatarInput.files[0];

      if (!name) {
        showToast('Name is required', 'error');
        return;
      }

      const formData = new FormData();
      formData.append('name', name);
      formData.append('bio', bio);
      if (avatarFile) {
        formData.append('profilePicture', avatarFile);
      }

      const submitBtn = modalForm.querySelector('button[type="submit"]');

      try {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Saving...';

        const res = await fetch(`${API_BASE_URL}/users/profile`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Failed to update profile');
        }

        // Update local auth user state
        setAuthUser(data.user);

        showToast('Profile updated successfully!', 'success');
        closeEditProfileModal();

        // Refresh profile page
        loadUserProfile(data.user._id);
      } catch (error) {
        showToast(error.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Save Changes';
      }
    });
  }
}
