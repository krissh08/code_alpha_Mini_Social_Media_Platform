const express = require('express');
const router = express.Router();
const { addComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/:postId', protect, addComment);
router.delete('/:commentId', protect, deleteComment);

module.exports = router;
