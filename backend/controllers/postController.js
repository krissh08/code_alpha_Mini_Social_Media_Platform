const Post = require('../models/Post');
const Comment = require('../models/Comment');
const fs = require('fs');
const path = require('path');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const text = req.body.text ? req.body.text.trim() : '';
    let image = '';

    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    // Validation: caption required OR image required
    if (!text && !image) {
      return res.status(400).json({ message: 'Post must contain text caption or an image attachment' });
    }

    const newPost = await Post.create({
      userId: req.user._id,
      text,
      image,
      likes: [],
      comments: []
    });

    const populatedPost = await Post.findById(newPost._id).populate(
      'userId',
      'name username profilePicture'
    );

    return res.status(201).json({
      message: 'Post created successfully',
      post: populatedPost
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all feed posts (Newest first)
// @route   GET /api/posts
// @access  Public
const getFeedPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name username profilePicture')
      .populate({
        path: 'comments',
        options: { sort: { createdAt: -1 } },
        populate: {
          path: 'userId',
          select: 'name username profilePicture'
        }
      });

    return res.status(200).json({ posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts by a specific user
// @route   GET /api/posts/user/:userId
// @access  Public
const getUserPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'name username profilePicture')
      .populate({
        path: 'comments',
        options: { sort: { createdAt: -1 } },
        populate: {
          path: 'userId',
          select: 'name username profilePicture'
        }
      });

    return res.status(200).json({ posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('userId', 'name username profilePicture')
      .populate({
        path: 'comments',
        populate: {
          path: 'userId',
          select: 'name username profilePicture'
        }
      });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    return res.status(200).json({ post });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check post ownership
    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Delete image file from server if it exists
    if (post.image) {
      const imagePath = path.join(__dirname, '..', post.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Delete all associated comments
    await Comment.deleteMany({ postId: post._id });

    // Delete post document
    await Post.findByIdAndDelete(post._id);

    return res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Like a post
// @route   PUT /api/posts/like/:id
// @access  Private
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Prevent duplicate likes
    const alreadyLiked = post.likes.some(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (alreadyLiked) {
      return res.status(400).json({ message: 'Post already liked' });
    }

    post.likes.push(req.user._id);
    await post.save();

    return res.status(200).json({
      message: 'Post liked',
      likesCount: post.likes.length,
      likes: post.likes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unlike a post
// @route   PUT /api/posts/unlike/:id
// @access  Private
const unlikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if liked
    const likedIndex = post.likes.findIndex(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (likedIndex === -1) {
      return res.status(400).json({ message: 'Post not liked yet' });
    }

    post.likes.splice(likedIndex, 1);
    await post.save();

    return res.status(200).json({
      message: 'Post unliked',
      likesCount: post.likes.length,
      likes: post.likes
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPost,
  getFeedPosts,
  getUserPosts,
  getPostById,
  deletePost,
  likePost,
  unlikePost
};
