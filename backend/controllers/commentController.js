const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @desc    Add comment to a post
// @route   POST /api/comments/:postId
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const { comment } = req.body;
    const { postId } = req.params;

    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment text cannot be empty' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const newComment = await Comment.create({
      postId,
      userId: req.user._id,
      comment: comment.trim()
    });

    // Add comment reference to post
    post.comments.push(newComment._id);
    await post.save();

    // Populate user info for immediate response rendering
    const populatedComment = await Comment.findById(newComment._id).populate(
      'userId',
      'name username profilePicture'
    );

    return res.status(201).json({
      message: 'Comment added successfully',
      comment: populatedComment,
      totalComments: post.comments.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private
const deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    const commentDoc = await Comment.findById(commentId);
    if (!commentDoc) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const post = await Post.findById(commentDoc.postId);

    // Check permission: Comment owner OR Post owner can delete
    const isCommentOwner = commentDoc.userId.toString() === req.user._id.toString();
    const isPostOwner = post && post.userId.toString() === req.user._id.toString();

    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Delete comment document
    await Comment.findByIdAndDelete(commentId);

    // Remove comment reference from post
    if (post) {
      post.comments = post.comments.filter((id) => id.toString() !== commentId);
      await post.save();
    }

    return res.status(200).json({
      message: 'Comment deleted successfully',
      totalComments: post ? post.comments.length : 0
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addComment,
  deleteComment
};
