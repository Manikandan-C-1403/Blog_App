const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const User = require('../models/User');
const Comment = require('../models/Comment');
const { auth, optionalAuth } = require('../middleware/auth');
const { upload, uploadToCloudinary } = require('../utils/cloudinary');

const router = express.Router();
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isString().withMessage('Category must be a string'),
  query('tag').optional().isString().withMessage('Tag must be a string'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('author').optional().isMongoId().withMessage('Author must be a valid ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { status: 'published' };

    if (req.query.category) {
      filter.categories = { $in: [req.query.category] };
    }

    if (req.query.tag) {
      filter.tags = { $in: [req.query.tag] };
    }

    if (req.query.author) {
      filter.author = req.query.author;
    }

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    const blogs = await Blog.find(filter)
      .populate('author', 'username firstName lastName avatar')
      .populate('comments', 'author content createdAt')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Blog.countDocuments(filter);

    res.json({
      blogs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching blogs' });
  }
});
router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const blogs = await Blog.aggregate([
      { $match: { status: 'published' } },
      {
        $addFields: {
          likeCount: { $size: '$likes' },
          score: {
            $add: [
              { $multiply: [{ $size: '$likes' }, 2] },
              { $divide: ['$views', 10] }
            ]
          }
        }
      },
      { $sort: { score: -1, publishedAt: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
          pipeline: [
            { $project: { username: 1, firstName: 1, lastName: 1, avatar: 1 } }
          ]
        }
      },
      { $unwind: '$author' }
    ]);

    res.json({ blogs });
  } catch (error) {
    console.error('Get trending blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching trending blogs' });
  }
});
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const blogs = await Blog.aggregate([
      { $match: { status: 'published' } },
      {
        $addFields: {
          likeCount: { $size: '$likes' },
          commentCount: { $size: '$comments' },
          score: {
            $add: [
              { $multiply: [{ $size: '$likes' }, 3] },
              { $multiply: [{ $size: '$comments' }, 2] },
              { $divide: ['$views', 5] }
            ]
          }
        }
      },
      { $match: { score: { $gte: 5 } } },
      { $sort: { score: -1, publishedAt: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
          pipeline: [
            { $project: { username: 1, firstName: 1, lastName: 1, avatar: 1 } }
          ]
        }
      },
      { $unwind: '$author' }
    ]);

    res.json({ blogs });
  } catch (error) {
    console.error('Get featured blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching featured blogs' });
  }
});
router.get('/search', async (req, res) => {
  try {
    const { q, category, tag, author, sort = 'createdAt', order = 'desc', page = 1, limit = 10 } = req.query;

    let searchQuery = { status: 'published' };

    if (q) {
      searchQuery.$or = [
        { title: { $regex: q, $options: 'i' } },
        { content: { $regex: q, $options: 'i' } },
        { excerpt: { $regex: q, $options: 'i' } }
      ];
    }

    if (category) {
      searchQuery.categories = { $in: [new RegExp(category, 'i')] };
    }

    if (tag) {
      searchQuery.tags = { $in: [new RegExp(tag, 'i')] };
    }

    if (author) {
      const authorUser = await User.findOne({
        $or: [
          { username: { $regex: author, $options: 'i' } },
          { firstName: { $regex: author, $options: 'i' } },
          { lastName: { $regex: author, $options: 'i' } }
        ]
      });
      if (authorUser) {
        searchQuery.author = authorUser._id;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;


    const blogs = await Blog.find(searchQuery)
      .populate('author', 'username firstName lastName avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const totalBlogs = await Blog.countDocuments(searchQuery);
    const totalPages = Math.ceil(totalBlogs / parseInt(limit));

    const allBlogs = await Blog.find({ status: 'published' });
    const categories = [...new Set(allBlogs.flatMap(blog => blog.categories))];
    const tags = [...new Set(allBlogs.flatMap(blog => blog.tags))];

    res.json({
      blogs,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalBlogs,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      },
      filters: {
        categories: categories.sort(),
        tags: tags.sort()
      },
      searchParams: { q, category, tag, author, sort, order }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Error searching blogs', error: error.message });
  }
});
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug })
      .populate('author', 'username firstName lastName avatar bio social')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username firstName lastName avatar'
        },
        options: { sort: { createdAt: -1 } }
      });

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (blog.status !== 'published' && (!req.user || blog.author._id.toString() !== req.user.id)) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    blog.views += 1;
    await blog.save();

    let isLiked = false;
    if (req.user) {
      isLiked = blog.likes.some(like => like.user.toString() === req.user.id);
    }

    res.json({
      blog: {
        ...blog.toObject(),
        isLiked,
        likeCount: blog.likes.length,
        commentCount: blog.comments.length
      }
    });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ message: 'Server error while fetching blog' });
  }
});
router.post('/', auth, upload.single('featuredImage'), [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('content').notEmpty().withMessage('Content is required'),
  body('excerpt')
    .optional()
    .isLength({ max: 300 })
    .withMessage('Excerpt cannot exceed 300 characters'),
  body('categories')
    .optional()
    .custom((value) => {
      if (value !== undefined && !Array.isArray(value)) {
        throw new Error('Categories must be an array');
      }
      return true;
    }),
  body('tags')
    .optional()
    .custom((value) => {
      if (value !== undefined && !Array.isArray(value)) {
        throw new Error('Tags must be an array');
      }
      return true;
    }),
  body('status')
    .optional()
    .isIn(['draft', 'published'])
    .withMessage('Status must be either draft or published')
], async (req, res) => {
  try {
    if (req.body['categories[]']) {
      req.body.categories = Array.isArray(req.body['categories[]']) 
        ? req.body['categories[]'] 
        : [req.body['categories[]']];
      delete req.body['categories[]'];
    }

    if (req.body['tags[]']) {
      req.body.tags = Array.isArray(req.body['tags[]']) 
        ? req.body['tags[]'] 
        : [req.body['tags[]']];
      delete req.body['tags[]'];
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('Blog creation validation errors:', errors.array());
      console.error('Request body:', req.body);
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { title, content, excerpt, categories, tags, status, seo } = req.body;

    let featuredImage = '';
    if (req.file) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        console.warn('Cloudinary not configured, skipping image upload');
        featuredImage = '';
      } else {
        try {
          const result = await uploadToCloudinary(req.file.buffer, 'blog-images');
          featuredImage = result.url;
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          return res.status(400).json({ 
            message: 'Error uploading image', 
            error: uploadError.message,
            details: uploadError
          });
        }
      }
    }

    const blog = new Blog({
      title,
      content,
      excerpt,
      featuredImage,
      author: req.user.id,
      categories: categories || [],
      tags: tags || [],
      status: status || 'draft',
      seo: seo || {}
    });

    await blog.save();
    await blog.populate('author', 'username firstName lastName avatar');

    res.status(201).json({
      message: 'Blog created successfully',
      blog
    });
  } catch (error) {
    console.error('Create blog error:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);

    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Blog validation failed', 
        error: error.message,
        details: error.errors 
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Blog with this title already exists', 
        error: 'Duplicate key error' 
      });
    }

    res.status(500).json({ 
      message: 'Server error while creating blog',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});
router.put('/:id', auth, upload.single('featuredImage'), [
  body('title')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('excerpt')
    .optional()
    .isLength({ max: 300 })
    .withMessage('Excerpt cannot exceed 300 characters'),
  body('categories')
    .optional()
    .isArray()
    .withMessage('Categories must be an array'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Status must be draft, published, or archived')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this blog' });
    }

    const { title, content, excerpt, categories, tags, status, seo } = req.body;

    if (title) blog.title = title;
    if (content) blog.content = content;
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (categories) blog.categories = categories;
    if (tags) blog.tags = tags;
    if (status) blog.status = status;
    if (seo) blog.seo = { ...blog.seo, ...seo };

    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file.buffer, 'blog-images');
        blog.featuredImage = result.url;
      } catch (uploadError) {
        console.error('Image upload error:', uploadError);
        return res.status(400).json({ message: 'Error uploading image' });
      }
    }

    await blog.save();
    await blog.populate('author', 'username firstName lastName avatar');

    res.json({
      message: 'Blog updated successfully',
      blog
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({ message: 'Server error while updating blog' });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this blog' });
    }

    await Comment.deleteMany({ blog: blog._id });

    await Blog.findByIdAndDelete(req.params.id);

    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ message: 'Server error while deleting blog' });
  }
});
router.post('/:id/like', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const existingLike = blog.likes.find(like => like.user.toString() === req.user.id);

    if (existingLike) {
      blog.likes = blog.likes.filter(like => like.user.toString() !== req.user.id);
    } else {
      blog.likes.push({ user: req.user.id });
    }

    await blog.save();

    res.json({
      message: existingLike ? 'Blog unliked' : 'Blog liked',
      isLiked: !existingLike,
      likeCount: blog.likes.length
    });
  } catch (error) {
    console.error('Like blog error:', error);
    res.status(500).json({ message: 'Server error while liking blog' });
  }
});
router.get('/user/:userId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { 
      author: req.params.userId,
      status: 'published'
    };

    const blogs = await Blog.find(filter)
      .populate('author', 'username firstName lastName avatar')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Blog.countDocuments(filter);

    res.json({
      blogs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching user blogs' });
  }
});
router.post('/:id/comments', auth, [
  body('content')
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const Comment = require('../models/Comment');

    const comment = new Comment({
      content: req.body.content,
      author: req.user.id,
      blog: blog._id
    });

    await comment.save();
    await comment.populate('author', 'username firstName lastName avatar');

    blog.comments.push(comment._id);
    await blog.save();

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error while adding comment' });
  }
});

module.exports = router;