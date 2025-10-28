const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const blogRoutes = require('./routes/blog');
const userRoutes = require('./routes/user');
const commentRoutes = require('./routes/comment');
const Blog = require('./models/Blog');
const User = require('./models/User');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:3003',
    'http://localhost:3004',
    /^http:\/\/127\.0\.0\.1:\d+$/,
    /^http:\/\/localhost:\d+$/
  ],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/api/auth', authRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/users', userRoutes);
app.use('/api/comments', commentRoutes);
app.get('/api/health', (req, res) => {
  res.json({ message: 'Blog API is running!' });
});

app.get('/api/stats', async (req, res) => {
  try {
    const [totalBlogs, totalAuthors, totalViewsResult] = await Promise.all([
      Blog.countDocuments({ status: 'published' }),
      User.countDocuments(),
      Blog.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: null, totalViews: { $sum: '$views' } } }
      ])
    ]);

    const totalViews = totalViewsResult.length > 0 ? totalViewsResult[0].totalViews : 0;

    res.json({
      totalBlogs,
      totalAuthors,
      totalViews
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});


mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blogapp')
.then(() => {
  console.log('✓ Connected to MongoDB');
  app.listen(PORT, () => {
    console.log(`✓ Server is running on port ${PORT}`);
  });
})
.catch((error) => {
  console.error('✗ MongoDB connection error:', error);
  process.exit(1);
});

module.exports = app;