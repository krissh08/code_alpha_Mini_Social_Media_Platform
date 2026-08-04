const User = require('../models/User');
const Post = require('../models/Post');

// @desc    Get user profile by ID
// @route   GET /api/users/profile/:id
// @access  Public / Optional Auth
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'name username profilePicture')
      .populate('following', 'name username profilePicture');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totalPosts = await Post.countDocuments({ userId: req.params.id });

    let isFollowing = false;
    if (req.user) {
      isFollowing = user.followers.some((f) => f._id.toString() === req.user._id.toString());
    }

    return res.status(200).json({
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        profilePicture: user.profilePicture,
        bio: user.bio,
        createdAt: user.createdAt,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        totalPosts,
        followers: user.followers,
        following: user.following,
        isFollowing
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged in user profile (name, bio, profilePicture)
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (bio !== undefined) user.bio = bio.trim();

    if (req.file) {
      user.profilePicture = `/uploads/${req.file.filename}`;
    }

    await user.save();

    const totalPosts = await Post.countDocuments({ userId: user._id });

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        profilePicture: user.profilePicture,
        bio: user.bio,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        totalPosts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Follow another user
// @route   PUT /api/users/follow/:id
// @access  Private
const followUser = async (req, res, next) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id.toString();

    // Prevent self-follow
    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent duplicate follow
    if (targetUser.followers.includes(currentUserId)) {
      return res.status(400).json({ message: 'You are already following this user' });
    }

    // Add target to current user's following list
    currentUser.following.push(targetUserId);
    await currentUser.save();

    // Add current user to target user's followers list
    targetUser.followers.push(currentUserId);
    await targetUser.save();

    return res.status(200).json({
      message: `You are now following @${targetUser.username}`,
      targetUserFollowersCount: targetUser.followers.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unfollow another user
// @route   PUT /api/users/unfollow/:id
// @access  Private
const unfollowUser = async (req, res, next) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id.toString();

    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: 'You cannot unfollow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove target from current user's following
    currentUser.following = currentUser.following.filter(
      (id) => id.toString() !== targetUserId
    );
    await currentUser.save();

    // Remove current user from target user's followers
    targetUser.followers = targetUser.followers.filter(
      (id) => id.toString() !== currentUserId
    );
    await targetUser.save();

    return res.status(200).json({
      message: `You unfollowed @${targetUser.username}`,
      targetUserFollowersCount: targetUser.followers.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users by username or name
// @route   GET /api/users/search
// @access  Public
const searchUsers = async (req, res, next) => {
  try {
    const query = req.query.q || '';
    if (!query.trim()) {
      return res.status(200).json({ users: [] });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { name: { $regex: query, $options: 'i' } }
      ]
    })
      .select('name username profilePicture bio')
      .limit(10);

    return res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
  searchUsers
};
