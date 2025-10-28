import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  PenTool, 
  Eye, 
  Heart, 
  MessageCircle, 
  Edit, 
  Trash2, 
  Plus,
  Calendar,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [stats, setStats] = useState({
    totalBlogs: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUserBlogs();
    fetchStats();
  }, [filter]);

  const fetchUserBlogs = async () => {
    try {
      const response = await axios.get(`/blogs/user/${user.id}?status=${filter === 'all' ? '' : filter}`);
      setBlogs(response.data.blogs);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user blogs:', error);
      toast.error('Failed to load your blogs');
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`/blogs/user/${user.id}`);
      const userBlogs = response.data.blogs;

      const totalViews = userBlogs.reduce((sum, blog) => sum + blog.views, 0);
      const totalLikes = userBlogs.reduce((sum, blog) => sum + (blog.likeCount || 0), 0);
      const totalComments = userBlogs.reduce((sum, blog) => sum + (blog.commentCount || 0), 0);

      setStats({
        totalBlogs: userBlogs.length,
        totalViews,
        totalLikes,
        totalComments
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDelete = async (blogId) => {
    if (window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
      try {
        await axios.delete(`/blogs/${blogId}`);
        setBlogs(blogs.filter(blog => blog._id !== blogId));
        toast.success('Blog deleted successfully');
        fetchStats();
      } catch (error) {
        console.error('Error deleting blog:', error);
        toast.error('Failed to delete blog');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="w-full px-6 sm:px-12 lg:px-20">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-300">Welcome back, {user?.firstName}!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-900 rounded-lg shadow-lg border border-gray-700 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-gray-800 rounded-lg">
                <PenTool className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Total Blogs</p>
                <p className="text-2xl font-bold text-white">{stats.totalBlogs}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg shadow-lg border border-gray-700 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-gray-800 rounded-lg">
                <Eye className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Total Views</p>
                <p className="text-2xl font-bold text-white">{stats.totalViews}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg shadow-lg border border-gray-700 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-gray-800 rounded-lg">
                <Heart className="h-6 w-6 text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Total Likes</p>
                <p className="text-2xl font-bold text-white">{stats.totalLikes}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg shadow-lg border border-gray-700 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-gray-800 rounded-lg">
                <MessageCircle className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Total Comments</p>
                <p className="text-2xl font-bold text-white">{stats.totalComments}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-gray-900 rounded-lg shadow-lg border border-gray-700">
          <div className="px-6 py-4 border-b border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-medium text-white">Your Blog Posts</h2>
              <div className="mt-4 sm:mt-0 flex space-x-3">
                <div className="flex rounded-md shadow-sm">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 text-sm font-medium rounded-l-md border ${
                      filter === 'all'
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilter('published')}
                    className={`px-4 py-2 text-sm font-medium border-t border-b ${
                      filter === 'published'
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Published
                  </button>
                  <button
                    onClick={() => setFilter('draft')}
                    className={`px-4 py-2 text-sm font-medium rounded-r-md border ${
                      filter === 'draft'
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Drafts
                  </button>
                </div>

                <Link
                  to="/create"
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Post</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="p-6">
            {blogs.length === 0 ? (
              <div className="text-center py-12">
                <PenTool className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No blog posts</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating your first blog post.
                </p>
                <div className="mt-6">
                  <Link
                    to="/create"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Post
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {blogs.map((blog) => (
                  <div key={blog._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            blog.status === 'published'
                              ? 'bg-green-100 text-green-800'
                              : blog.status === 'draft'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {blog.status}
                          </span>
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(blog.createdAt)}</span>
                          </div>
                        </div>

                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          <Link
                            to={`/blog/${blog.slug}`}
                            className="hover:text-primary-600 transition-colors"
                          >
                            {blog.title}
                          </Link>
                        </h3>

                        <p className="text-gray-600 mb-4">
                          {blog.excerpt || blog.content.substring(0, 150) + '...'}
                        </p>

                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Eye className="h-4 w-4" />
                            <span>{blog.views}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Heart className="h-4 w-4" />
                            <span>{blog.likeCount || 0}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="h-4 w-4" />
                            <span>{blog.commentCount || 0}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <Link
                          to={`/edit/${blog._id}`}
                          className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(blog._id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;