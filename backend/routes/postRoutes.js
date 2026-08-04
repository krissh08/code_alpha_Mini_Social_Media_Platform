const express = require('express');
const router = express.Router();
const {
  createPost,
  getFeedPosts,
  getUserPosts,
  getPostById,
  deletePost,
  likePost,
  unlikePost
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getFeedPosts);
router.get('/user/:userId', getUserPosts);
router.get('/:id', getPostById);
router.post('/', protect, upload.single('image'), createPost);
router.delete('/:id', protect, deletePost);
router.put('/like/:id', protect, likePost);
router.put('/unlike/:id', protect, unlikePost);

module.exports = router;
