import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { TrendingUp, Clock, Eye, ArrowRight, Search, Users, BookOpen, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import BlogCard from '../components/BlogCard';

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [trendingBlogs, setTrendingBlogs] = useState([]);
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [stats, setStats] = useState({ totalBlogs: 0, totalAuthors: 0, totalViews: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    fetchBlogs();
    fetchTrendingBlogs();
    fetchFeaturedBlogs();
    fetchStats();
  }, []);

  const fetchBlogs = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`/blogs?page=${pageNum}&limit=6`);
      if (pageNum === 1) {
        setBlogs(response.data.blogs);
      } else {
        setBlogs(prev => [...prev, ...response.data.blogs]);
      }
      setHasMore(response.data.pagination.hasNext);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      toast.error('Failed to load blogs');
      setLoading(false);
    }
  };

  const fetchTrendingBlogs = async () => {
    try {
      const response = await axios.get('/blogs/trending?limit=5');
      setTrendingBlogs(response.data.blogs);
    } catch (error) {
      console.error('Error fetching trending blogs:', error);
    }
  };

  const fetchFeaturedBlogs = async () => {
    try {
      const response = await axios.get('/blogs/featured?limit=3');
      setFeaturedBlogs(response.data.blogs);
    } catch (error) {
      console.error('Error fetching featured blogs:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats({ totalBlogs: 1250, totalAuthors: 342, totalViews: 15420 });
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchBlogs(nextPage);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const handleBlogClick = (slug) => {
    navigate(`/blog/${slug}`);
  };

  const handleCategoryClick = (category) => {
    navigate(`/search?category=${encodeURIComponent(category)}`);
  };

  const handleAuthorClick = (authorId, e) => {
    e?.stopPropagation();
    navigate(`/user/${authorId}`);
  };

  if (loading && blogs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <section className="bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <Users className="h-4 w-4 mr-2" />
            <span className="text-sm font-medium">Join {stats.totalAuthors}+ writers</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Share Your Story
          </h1>
          <p className="text-lg md:text-xl mb-8 text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Join our community of writers and readers. Discover amazing stories,
            share your thoughts, and connect with like-minded people.
          </p>
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mb-8">
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-white mb-1">{stats.totalBlogs}+</div>
              <div className="text-gray-300 text-sm">Stories Published</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-white mb-1">{stats.totalAuthors}+</div>
              <div className="text-gray-300 text-sm">Active Writers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-white mb-1">{stats.totalViews}+</div>
              <div className="text-gray-300 text-sm">Total Reads</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-3 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
            >
              Start Writing
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/search"
              className="px-8 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-gray-900 transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <Search className="h-5 w-5" />
              Explore Stories
            </Link>
          </div>
        </div>
      </section>
      {featuredBlogs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Featured Stories</h2>
              <p className="text-gray-600 mt-2">Handpicked stories worth reading</p>
            </div>
            <Link
              to="/search?featured=true"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors flex items-center gap-2"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredBlogs.map((blog) => (
              <div
                key={blog._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col h-full"
                onClick={() => handleBlogClick(blog.slug)}
              >
                {blog.featuredImage && (
                  <div className="h-48 overflow-hidden flex-shrink-0">
                    <img
                      src={blog.featuredImage}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {blog.readTime} min read
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {blog.views} views
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-purple-600 transition-colors">
                    {blog.title}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-3 flex-1">{blog.excerpt}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span
                      className="text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
                      onClick={(e) => handleAuthorClick(blog.author._id, e)}
                    >
                      By {blog.author.firstName} {blog.author.lastName}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(blog.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Latest Stories</h2>
              <Link
                to="/search"
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors flex items-center gap-2"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-6">
              {blogs.map((blog) => (
                <div
                  key={blog._id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 cursor-pointer md:h-72 h-auto min-h-64"
                  onClick={() => handleBlogClick(blog.slug)}
                >
                  <div className="flex flex-col md:flex-row h-full">
                    {blog.featuredImage && (
                      <div className="md:w-2/5 flex-shrink-0 h-48 md:h-full">
                        <img
                          src={blog.featuredImage}
                          alt={blog.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className={`flex-1 ${blog.featuredImage ? 'md:w-3/5' : 'w-full'}`}>
                      <div className="p-6 flex flex-col h-full">
                        <div className="mb-4 flex-1">
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                            <span
                              className="font-medium text-gray-900 hover:text-purple-600 transition-colors cursor-pointer"
                              onClick={(e) => handleAuthorClick(blog.author._id, e)}
                            >
                              {blog.author.firstName} {blog.author.lastName}
                            </span>
                            <span>•</span>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(blog.createdAt)}</span>
                            </div>
                          </div>

                          <h3 className="text-xl font-bold text-gray-900 mb-3 hover:text-purple-600 transition-colors line-clamp-2 leading-tight">
                            {blog.title}
                          </h3>

                          <p className="text-gray-600 line-clamp-3">
                            {blog.excerpt}
                          </p>
                        </div>
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {blog.categories?.map((category, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium capitalize hover:bg-gray-200 transition-colors cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCategoryClick(category);
                                }}
                              >
                                {category}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-500 pt-2 border-t border-gray-100">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {blog.readTime} min read
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              {blog.views} views
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {blogs.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No blogs found</h3>
                <p className="text-gray-600 mb-6">Be the first to write one!</p>
                <Link
                  to="/create"
                  className="inline-block px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 transform hover:scale-105 shadow-sm"
                >
                  Write Your First Blog
                </Link>
              </div>
            )}

            {hasMore && blogs.length > 0 && (
              <div className="text-center mt-8">
                <button
                  onClick={loadMore}
                  className="px-8 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 transform hover:scale-105 shadow-sm font-medium"
                >
                  Load More Stories
                </button>
              </div>
            )}
          </div>
          <div className="lg:w-1/3 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-6">
                <TrendingUp className="h-5 w-5 text-orange-500" />
                <h3 className="text-lg font-bold text-gray-900">Trending</h3>
              </div>
              <div className="space-y-4">
                {trendingBlogs.map((blog, index) => (
                  <div
                    key={blog._id}
                    className="flex space-x-4 items-start group cursor-pointer"
                    onClick={() => handleBlogClick(blog.slug)}
                  >
                    <span className="text-lg font-bold text-gray-400 flex-shrink-0 w-6">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex gap-3">
                        {blog.featuredImage && (
                          <img
                            src={blog.featuredImage}
                            alt={blog.title}
                            className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-purple-600 transition-colors text-sm">
                            {blog.title}
                          </h4>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {blog.views}
                            </span>
                            <span>{blog.author?.firstName} {blog.author?.lastName}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Popular Topics</h3>
              <div className="flex flex-wrap gap-2">
                {['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Entertainment'].map((category) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 hover:text-gray-900 transition-all duration-200 transform hover:scale-105 font-medium"
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl p-6 text-white text-center">
              <h3 className="text-lg font-bold mb-3">Stay Inspired</h3>
              <p className="text-purple-100 mb-4 text-sm">
                Get the best stories delivered to your inbox weekly
              </p>
              <button className="w-full py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                Subscribe Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;