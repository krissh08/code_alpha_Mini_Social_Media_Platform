# ConnectHub – Mini Social Media Platform

ConnectHub is a feature-rich, full-stack mini social media application built with a modern tech stack: **HTML5, CSS3, Vanilla JavaScript, Express.js (Node.js)**, and **MongoDB with Mongoose**.

It features a clean, responsive white-card & blue accent design, full user authentication (JWT + bcrypt), real-time feed updates, image upload support via Multer, liking, commenting, following/unfollowing users, and profile management.

---

## 🌟 Key Features

- **Authentication System**:
  - Secure User Registration & Login
  - Password hashing using `bcryptjs`
  - JWT Token Authentication & Protected API Endpoints
  - Token-based persistent sessions & Logout functionality
- **User Feed**:
  - Displays newest posts first
  - Dynamic card rendering (user avatar, username, time ago, text caption, image attachment)
  - Post deletion (for post owner)
  - Interactive Like / Unlike toggle with live counters (prevents duplicate likes)
  - Interactive Comments section with live counters and deletion options
- **Post Creation**:
  - Write text captions and/or upload photos (JPEG, PNG, GIF, WEBP)
  - Live image preview & remove feature before publishing
  - Uploaded images stored in `backend/uploads/` via `multer`
- **Follow System**:
  - Follow and Unfollow other users
  - Live updates for both target user's followers list and current user's following list
  - Prevents self-following and duplicate follows
- **Profile Management**:
  - Displays user avatar, name, username, bio, total posts, follower count, and following count
  - Edit Profile modal allowing updates to name, bio, and profile picture upload
- **User Search & Extras**:
  - Search users by username or full name with dropdown suggestions
  - Dynamic toast notifications for user actions and error feedback
  - Responsive layout optimized for desktop and mobile devices

---

## 📁 Folder Structure

```
Mini_Social_Media_Platform/
├── README.md
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── .env
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── postController.js
│   │   └── commentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── postRoutes.js
│   │   └── commentRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   └── errorHandler.js
│   └── uploads/
└── frontend/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── feed.html
    ├── profile.html
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── config.js
    │   ├── toast.js
    │   ├── auth.js
    │   ├── comments.js
    │   ├── feed.js
    │   └── profile.js
    └── images/
```

---

## 🛠️ Technology Stack & Dependencies

### Backend
- **Node.js & Express.js**: Server framework
- **MongoDB & Mongoose**: Object Data Modeling (ODM)
- **bcryptjs**: Password hashing
- **jsonwebtoken (JWT)**: Secure user authentication
- **multer**: Multipart form-data handling for image uploads
- **cors**: Cross-Origin Resource Sharing
- **dotenv**: Environment variable management
- **nodemon** *(dev)*: Auto-reloading server development tool

### Frontend
- **HTML5 & CSS3**: Semantic layout, modern CSS variables, flexbox, grid, glassmorphism, responsive breakpoints
- **Vanilla JavaScript (ES6+)**: Fetch API, Async/Await, DOM manipulation, custom event handling (No React dependency)

---

## 🚀 Getting Started & Installation

### Prerequisites
- Node.js (v16+ recommended)
- MongoDB installed locally OR a MongoDB Atlas cluster URI

### 1. MongoDB Setup
Ensure your local MongoDB service is running:
```bash
# Windows MongoDB service startup (if installed locally)
net start MongoDB
```
Or set your `MONGO_URI` connection string inside `backend/.env`.

### 2. Backend Installation & Run

Navigate to the `backend/` directory and install dependencies:
```bash
cd backend
npm install
```

Start the backend server:
```bash
# Development mode (with nodemon)
npm run dev

# OR Production mode
npm start
```
The server runs on **`http://localhost:5000`** by default.

### 3. Frontend Execution

The frontend is served directly by Express at **`http://localhost:5000`** or can be launched using Live Server / directly opening `frontend/index.html` in a web browser.

---

## 📡 API Endpoints Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Register new user account |
| **POST** | `/api/auth/login` | Public | Authenticate user & return JWT |
| **GET** | `/api/auth/me` | Private | Get currently authenticated user info |
| **GET** | `/api/users/profile/:id` | Public | Get user profile and follower/following stats |
| **PUT** | `/api/users/profile` | Private | Update user name, bio, profile picture |
| **PUT** | `/api/users/follow/:id` | Private | Follow a user |
| **PUT** | `/api/users/unfollow/:id` | Private | Unfollow a user |
| **GET** | `/api/users/search?q=query` | Public | Search users by name or username |
| **GET** | `/api/posts` | Public | Get all feed posts (newest first) |
| **GET** | `/api/posts/user/:userId` | Public | Get posts published by a specific user |
| **POST** | `/api/posts` | Private | Create new post (text and/or image upload) |
| **DELETE** | `/api/posts/:id` | Private | Delete own post |
| **PUT** | `/api/posts/like/:id` | Private | Like a post |
| **PUT** | `/api/posts/unlike/:id` | Private | Unlike a post |
| **POST** | `/api/comments/:postId` | Private | Add comment to a post |
| **DELETE** | `/api/comments/:commentId` | Private | Delete a comment |

---

## 🖼️ Screenshots Placeholder

```
+-----------------------------------------------------------------------+
|                              ConnectHub                               |
|   [ Search users... ]                          Home  Profile  Logout  |
+-----------------------------------------------------------------------+
|  +-----------------------------------------------------------------+  |
|  | [User Avatar]  What's on your mind?                             |  |
|  | [ Attach Photo ]                                     [ Post ]   |  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | [User Avatar]  Alex Smith  @alex  •  5m ago            [Delete] |  |
|  | Excited to launch ConnectHub platform today! 🚀                 |  |
|  | [ Attached Image ]                                              |  |
|  | 12 Likes • 3 Comments                                           |  |
|  | [ Liked ]  [ Comment ]                                          |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------------------------------------------+
```

---

## 💡 Future Improvements

- Direct Messaging / Real-time chat using Socket.io
- Notifications tab for likes, comments, and new followers
- Bookmark / Saved posts feature
- Dark mode toggle
