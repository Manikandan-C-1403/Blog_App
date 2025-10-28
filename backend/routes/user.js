const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'username firstName lastName avatar')
      .populate('following', 'username firstName lastName avatar')
      .select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const blogCount = await Blog.countDocuments({ 
      author: user._id, 
      status: 'published' 
    });

    res.json({
      user: {
        ...user.toObject(),
        blogCount,
        followerCount: user.followers.length,
        followingCount: user.following.length
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error while fetching user' });
  }
});

router.post('/:id/follow', auth, async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (userToFollow._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const isFollowing = currentUser.following.includes(userToFollow._id);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== userToFollow._id.toString()
      );
      userToFollow.followers = userToFollow.followers.filter(
        id => id.toString() !== currentUser._id.toString()
      );
    } else {
      currentUser.following.push(userToFollow._id);
      userToFollow.followers.push(currentUser._id);
    }

    await currentUser.save();
    await userToFollow.save();

    res.json({
      message: isFollowing ? 'User unfollowed' : 'User followed',
      isFollowing: !isFollowing,
      followerCount: userToFollow.followers.length
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Server error while following user' });
  }
});

router.get('/:id/followers', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.params.id)
      .populate({
        path: 'followers',
        select: 'username firstName lastName avatar bio',
        options: { skip, limit }
      });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totalFollowers = await User.findById(req.params.id).select('followers');

    res.json({
      followers: user.followers,
      pagination: {
        current: page,
        pages: Math.ceil(totalFollowers.followers.length / limit),
        total: totalFollowers.followers.length,
        hasNext: page < Math.ceil(totalFollowers.followers.length / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Server error while fetching followers' });
  }
});

router.get('/:id/following', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.params.id)
      .populate({
        path: 'following',
        select: 'username firstName lastName avatar bio',
        options: { skip, limit }
      });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totalFollowing = await User.findById(req.params.id).select('following');

    res.json({
      following: user.following,
      pagination: {
        current: page,
        pages: Math.ceil(totalFollowing.following.length / limit),
        total: totalFollowing.following.length,
        hasNext: page < Math.ceil(totalFollowing.following.length / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error while fetching following' });
  }
});

router.post('/bookmark/:blogId', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const user = await User.findById(req.user.id);
    const isBookmarked = user.bookmarks.includes(blog._id);

    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter(
        id => id.toString() !== blog._id.toString()
      );
    } else {
      user.bookmarks.push(blog._id);
    }

    await user.save();

    res.json({
      message: isBookmarked ? 'Bookmark removed' : 'Blog bookmarked',
      isBookmarked: !isBookmarked
    });
  } catch (error) {
    console.error('Bookmark error:', error);
    res.status(500).json({ message: 'Server error while bookmarking' });
  }
});

router.get('/bookmarks', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id)
      .populate({
        path: 'bookmarks',
        populate: {
          path: 'author',
          select: 'username firstName lastName avatar'
        },
        options: { skip, limit, sort: { createdAt: -1 } }
      });

    const totalBookmarks = await User.findById(req.user.id).select('bookmarks');

    res.json({
      bookmarks: user.bookmarks,
      pagination: {
        current: page,
        pages: Math.ceil(totalBookmarks.bookmarks.length / limit),
        total: totalBookmarks.bookmarks.length,
        hasNext: page < Math.ceil(totalBookmarks.bookmarks.length / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    res.status(500).json({ message: 'Server error while fetching bookmarks' });
  }
});

router.get('/search', async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } }
      ]
    })
    .select('username firstName lastName avatar bio')
    .skip(skip)
    .limit(parseInt(limit));

    const total = await User.countDocuments({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } }
      ]
    });

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error while searching users' });
  }
});

module.exports = router;