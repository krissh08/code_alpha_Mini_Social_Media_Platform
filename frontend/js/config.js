// ConnectHub Frontend Global Configuration & Helpers

const API_BASE_URL = 'http://localhost:5000/api';

// Token Management
const getToken = () => localStorage.getItem('connecthub_token');
const setToken = (token) => localStorage.setItem('connecthub_token', token);
const removeToken = () => localStorage.removeItem('connecthub_token');

// User Storage Helpers
const getAuthUser = () => {
  const userStr = localStorage.getItem('connecthub_user');
  return userStr ? JSON.parse(userStr) : null;
};

const setAuthUser = (user) => {
  localStorage.setItem('connecthub_user', JSON.stringify(user));
};

const removeAuthUser = () => {
  localStorage.removeItem('connecthub_user');
};

const logout = () => {
  removeToken();
  removeAuthUser();
  window.location.href = 'login.html';
};

// SVG / Avatar Fallback Generator
const getDefaultAvatar = (name = 'User') => {
  const initial = name.charAt(0).toUpperCase();
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%232563eb"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-size="44" font-weight="bold" fill="%23ffffff" font-family="sans-serif">${initial}</text></svg>`;
};

// Get Full Image URL (handles uploaded files vs default/full URLs)
const getImageUrl = (imagePath, fallbackName = 'User') => {
  if (!imagePath) return getDefaultAvatar(fallbackName);
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  return `http://localhost:5000${imagePath}`;
};

// Format Relative Time (e.g. "2 mins ago", "1 hour ago")
const formatTimeAgo = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
};
