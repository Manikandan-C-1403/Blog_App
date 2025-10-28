import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import axios from 'axios';
import {
  Calendar,
  Clock,
  Heart,
  MessageCircle,
  Eye,
  Share2,
  Bookmark,
  Tag,
  Folder,
  ArrowLeft,
  Edit,
  Trash2,
  Facebook,
  Twitter,
  Linkedin,
  Link2,
  BookOpen,
  Mail,
  User,
  ChevronRight,
  TrendingUp,
  BookmarkCheck,
  Star,
  MoreHorizontal
} from 'lucide-react';
import toast from 'react-hot-toast';

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [relatedPosts, setRelatedPosts] = useState([]);

  useEffect(() => {
    fetchBlog();
    fetchRelatedPosts();
  }, [slug]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/blogs/${slug}`);
      setBlog(response.data.blog);
      setIsLiked(response.data.blog.isLiked);
      setIsBookmarked(response.data.blog.isBookmarked);
      setLikeCount(response.data.blog.likeCount);
      setComments(response.data.blog.comments || []);
    } catch (error) {
      console.error('Error fetching blog:', error);
      if (error.response?.status === 404) {
        toast.error('Blog not found');
        navigate('/');
      } else {
        toast.error('Failed to load blog');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedPosts = async () => {
    try {
      const response = await axios.get(`/blogs/${slug}/related`);
      setRelatedPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching related posts:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error('Please login to like blogs');
      return;
    }

    try {
      const response = await axios.post(`/blogs/${blog._id}/like`);
      setIsLiked(response.data.isLiked);
      setLikeCount(response.data.likeCount);
      toast.success(response.data.isLiked ? 'Liked!' : 'Like removed');
    } catch (error) {
      console.error('Error liking blog:', error);
      toast.error('Failed to like blog');
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.error('Please login to bookmark blogs');
      return;
    }

    try {
      const response = await axios.post(`/blogs/${blog._id}/bookmark`);
      setIsBookmarked(response.data.isBookmarked);
      toast.success(response.data.isBookmarked ? 'Saved to reading list!' : 'Removed from reading list');
    } catch (error) {
      console.error('Error bookmarking blog:', error);
      toast.error('Failed to bookmark blog');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to comment');
      return;
    }
    if (!newComment.trim()) return;

    try {
      setSubmittingComment(true);
      const response = await axios.post(`/blogs/${blog._id}/comments`, {
        content: newComment
      });
      setComments([response.data.comment, ...comments]);
      setNewComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;

    try {
      await axios.delete(`/blogs/${blog._id}`);
      toast.success('Blog post deleted successfully');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting blog:', error);
      toast.error('Failed to delete blog post');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const shareUrl = (platform = 'copy') => {
    const url = window.location.href;
    const title = blog.title;

    switch (platform) {
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`);
        break;
      case 'copy':
      default:
        navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
        break;
    }
    setShowShareMenu(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-6 bg-gradient-to-r from-slate-200 to-slate-300 rounded-full w-32"></div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="h-96 bg-gradient-to-r from-slate-200 to-slate-300"></div>
              <div className="p-8">
                <div className="h-8 bg-gradient-to-r from-slate-200 to-slate-300 rounded-xl w-3/4 mb-4"></div>
                <div className="h-6 bg-gradient-to-r from-slate-200 to-slate-300 rounded-xl w-1/2 mb-8"></div>
                <div className="flex items-center space-x-4 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-r from-slate-200 to-slate-300 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gradient-to-r from-slate-200 to-slate-300 rounded w-24"></div>
                    <div className="h-3 bg-gradient-to-r from-slate-200 to-slate-300 rounded w-16"></div>
                  </div>
                </div>
                <div className="space-y-3">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="h-4 bg-gradient-to-r from-slate-200 to-slate-300 rounded w-full"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <BookOpen className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4">Article Not Found</h1>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              The article you're looking for doesn't exist or may have been moved.
            </p>
            <Link
              to="/"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Articles
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-slate-600 hover:text-slate-900 transition-all duration-200 font-medium group px-4 py-2 rounded-xl hover:bg-white/50 backdrop-blur-sm"
            >
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
              Back to Stories
            </button>
            <div className="flex items-center space-x-3">
              {user && user.id === blog.author._id && (
                <>
                  <Link
                    to={`/edit/${blog._id}`}
                    className="flex items-center px-4 py-2 text-sm text-slate-700 hover:text-slate-900 hover:bg-white/50 backdrop-blur-sm rounded-xl transition-all duration-200 transform hover:scale-105 shadow-sm"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="flex items-center px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50/50 backdrop-blur-sm rounded-xl transition-all duration-200 transform hover:scale-105 shadow-sm"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </button>
                </>
              )}
              <button
                onClick={handleBookmark}
                className={`flex items-center px-4 py-2 text-sm rounded-xl transition-all duration-200 transform hover:scale-105 shadow-sm backdrop-blur-sm ${isBookmarked
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-yellow-200 hover:from-yellow-600 hover:to-orange-600'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
                  }`}
              >
                <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <article className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden mb-8">
              {blog.featuredImage && (
                <div className="relative h-80 lg:h-96 overflow-hidden">
                  <img
                    src={blog.featuredImage}
                    alt={blog.title}
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                  <div className="absolute top-6 left-6">
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg flex items-center space-x-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span>Featured Story</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-8">
                {blog.categories?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {blog.categories.slice(0, 3).map((category, index) => (
                      <Link
                        key={index}
                        to={`/search?category=${encodeURIComponent(category)}`}
                        className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 hover:from-blue-200 hover:to-purple-200 transition-all duration-200 transform hover:scale-105 shadow-sm"
                      >
                        <Folder className="w-4 h-4 mr-2" />
                        {category}
                      </Link>
                    ))}
                  </div>
                )}

                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4 leading-tight">
                  {blog.title}
                </h1>

                {blog.excerpt && (
                  <p className="text-xl text-slate-600 mb-8 leading-relaxed font-light bg-slate-50/50 rounded-xl p-6 border border-slate-100">
                    {blog.excerpt}
                  </p>
                )}
                <div className="flex items-center justify-between border-t border-b border-slate-100 py-6 mb-8">
                  <div className="flex items-center space-x-4">
                    <Link
                      to={`/user/${blog.author._id}`}
                      className="flex items-center space-x-4 group hover:bg-white/50 backdrop-blur-sm p-4 rounded-2xl transition-all duration-200 transform hover:scale-105 shadow-sm"
                    >
                      {blog.author.avatar ? (
                        <img
                          src={blog.author.avatar}
                          alt={blog.author.username}
                          className="w-14 h-14 rounded-full object-cover ring-4 ring-white/50 shadow-lg group-hover:ring-blue-100 transition-all duration-200"
                        />
                      ) : (
                        <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center ring-4 ring-white/50 shadow-lg group-hover:ring-blue-100 transition-all duration-200">
                          <User className="w-6 h-6 text-white" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors duration-200 text-lg">
                          {blog.author.firstName} {blog.author.lastName}
                        </p>
                        <p className="text-sm text-slate-500">@{blog.author.username}</p>
                      </div>
                    </Link>
                  </div>

                  <div className="flex items-center space-x-6 text-sm text-slate-500">
                    <div className="flex items-center space-x-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-xl shadow-sm">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span className="font-medium">{formatDate(blog.publishedAt || blog.createdAt)}</span>
                    </div>
                    <div className="flex items-center space-x-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-xl shadow-sm">
                      <Clock className="w-4 h-4 text-emerald-500" />
                      <span className="font-medium">{blog.readTime || 5} min read</span>
                    </div>
                    <div className="flex items-center space-x-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-xl shadow-sm">
                      <Eye className="w-4 h-4 text-purple-500" />
                      <span className="font-medium">{blog.views || 0}</span>
                    </div>
                  </div>
                </div>
                <div className="prose prose-lg max-w-none mb-8">
                  <div
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                    className="text-slate-700 leading-relaxed [&>h1]:text-2xl [&>h1]:font-bold [&>h1]:bg-gradient-to-r [&>h1]:from-slate-800 [&>h1]:to-slate-600 [&>h1]:bg-clip-text [&>h1]:text-transparent [&>h1]:mt-8 [&>h1]:mb-4 [&>h2]:text-xl [&>h2]:font-bold [&>h2]:bg-gradient-to-r [&>h2]:from-slate-800 [&>h2]:to-slate-600 [&>h2]:bg-clip-text [&>h2]:text-transparent [&>h2]:mt-8 [&>h2]:mb-4 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-slate-800 [&>h3]:mt-6 [&>h3]:mb-3 [&>p]:mb-6 [&>p]:leading-relaxed [&>ul]:mb-6 [&>ol]:mb-6 [&>li]:mb-2 [&>blockquote]:border-l-4 [&>blockquote]:border-gradient-to-b [&>blockquote]:from-blue-500 [&>blockquote]:to-purple-600 [&>blockquote]:pl-6 [&>blockquote]:italic [&>blockquote]:text-slate-600 [&>blockquote]:bg-gradient-to-r [&>blockquote]:from-blue-50 [&>blockquote]:to-purple-50 [&>blockquote]:py-4 [&>blockquote]:px-6 [&>blockquote]:rounded-xl [&>blockquote]:my-6 [&>img]:rounded-2xl [&>img]:shadow-lg [&>img]:my-6 [&>img]:w-full [&>img]:h-auto [&>img]:border [&>img]:border-white/20"
                  />
                </div>
                {blog.tags?.length > 0 && (
                  <div className="border-t border-slate-100 pt-6">
                    <h4 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wide flex items-center">
                      <Tag className="w-4 h-4 mr-2 text-blue-500" />
                      Tags
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {blog.tags.map((tag, index) => (
                        <Link
                          key={index}
                          to={`/search?tag=${encodeURIComponent(tag)}`}
                          className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-slate-100 to-blue-50 text-slate-700 hover:from-slate-200 hover:to-blue-100 hover:text-slate-900 transition-all duration-200 transform hover:scale-105 shadow-sm"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleLike}
                    className={`flex items-center space-x-3 px-6 py-3 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg ${isLiked
                        ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-red-200 hover:from-red-600 hover:to-pink-700'
                        : 'bg-white text-slate-700 hover:text-red-500 border border-slate-200 hover:border-red-200'
                      }`}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="font-semibold">{likeCount}</span>
                  </button>

                  <button className="flex items-center space-x-3 px-6 py-3 bg-white text-slate-700 hover:text-blue-500 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg border border-slate-200 hover:border-blue-200">
                    <MessageCircle className="w-5 h-5" />
                    <span className="font-semibold">{comments.length}</span>
                  </button>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    <Share2 className="w-5 h-5" />
                    <span className="font-semibold">Share</span>
                  </button>

                  {showShareMenu && (
                    <div className="absolute top-full right-0 mt-3 bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-4 z-10 min-w-[200px]">
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => shareUrl('twitter')}
                          className="flex items-center space-x-3 p-3 rounded-xl hover:bg-blue-50/50 transition-all duration-200 transform hover:scale-105"
                        >
                          <Twitter className="w-5 h-5 text-blue-400" />
                          <span className="font-medium text-slate-700">Twitter</span>
                        </button>
                        <button
                          onClick={() => shareUrl('linkedin')}
                          className="flex items-center space-x-3 p-3 rounded-xl hover:bg-blue-50/50 transition-all duration-200 transform hover:scale-105"
                        >
                          <Linkedin className="w-5 h-5 text-blue-600" />
                          <span className="font-medium text-slate-700">LinkedIn</span>
                        </button>
                        <button
                          onClick={() => shareUrl('facebook')}
                          className="flex items-center space-x-3 p-3 rounded-xl hover:bg-blue-50/50 transition-all duration-200 transform hover:scale-105"
                        >
                          <Facebook className="w-5 h-5 text-blue-600" />
                          <span className="font-medium text-slate-700">Facebook</span>
                        </button>
                        <button
                          onClick={() => shareUrl('email')}
                          className="flex items-center space-x-3 p-3 rounded-xl hover:bg-blue-50/50 transition-all duration-200 transform hover:scale-105"
                        >
                          <Mail className="w-5 h-5 text-slate-600" />
                          <span className="font-medium text-slate-700">Email</span>
                        </button>
                        <button
                          onClick={() => shareUrl('copy')}
                          className="flex items-center space-x-3 p-3 rounded-xl hover:bg-blue-50/50 transition-all duration-200 transform hover:scale-105 col-span-2"
                        >
                          <Link2 className="w-5 h-5 text-slate-600" />
                          <span className="font-medium text-slate-700">Copy Link</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Discussion ({comments.length})
                </h3>
              </div>
              {user ? (
                <div className="p-6 border-b border-slate-100">
                  <form onSubmit={handleCommentSubmit}>
                    <div className="flex space-x-4">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.username}
                          className="w-12 h-12 rounded-full object-cover flex-shrink-0 ring-4 ring-white/50 shadow-lg"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 ring-4 ring-white/50 shadow-lg">
                          <span className="text-lg font-semibold text-white">
                            {user.firstName?.[0] || user.username?.[0]}
                          </span>
                        </div>
                      )}
                      <div className="flex-1">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Share your thoughts... What resonated with you about this story?"
                          className="w-full px-6 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 bg-white/50 backdrop-blur-sm text-slate-900 placeholder-slate-500 text-lg min-h-[120px] shadow-inner"
                          rows="3"
                        />
                        <div className="flex justify-end mt-4">
                          <button
                            type="submit"
                            disabled={submittingComment || !newComment.trim()}
                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none font-semibold"
                          >
                            {submittingComment ? (
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span>Posting...</span>
                              </div>
                            ) : (
                              'Post Comment'
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="p-8 border-b border-slate-100 text-center bg-gradient-to-r from-blue-50/50 to-purple-50/50">
                  <MessageCircle className="mx-auto h-12 w-12 text-blue-400 mb-3" />
                  <p className="text-slate-600 mb-4 text-lg">Join the conversation!</p>
                  <Link
                    to="/login"
                    className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-semibold"
                  >
                    Login to Comment
                  </Link>
                </div>
              )}
              <div className="divide-y divide-slate-100">
                {comments.map((comment) => (
                  <div key={comment._id} className="p-6 group hover:bg-white/30 transition-all duration-200">
                    <div className="flex space-x-4">
                      {comment.author.avatar ? (
                        <img
                          src={comment.author.avatar}
                          alt={comment.author.username}
                          className="w-12 h-12 rounded-full object-cover flex-shrink-0 ring-4 ring-white/50 shadow-lg group-hover:ring-blue-100 transition-all duration-200"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 ring-4 ring-white/50 shadow-lg group-hover:ring-blue-100 transition-all duration-200">
                          <span className="text-lg font-semibold text-white">
                            {comment.author.firstName?.[0] || comment.author.username?.[0]}
                          </span>
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <span className="font-bold text-slate-900">
                              {comment.author.firstName} {comment.author.lastName}
                            </span>
                            <span className="text-sm text-slate-500 bg-white/50 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
                              @{comment.author.username}
                            </span>
                          </div>
                          <span className="text-sm text-slate-500 bg-white/50 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-slate-700 text-lg leading-relaxed bg-white/30 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {comments.length === 0 && (
                  <div className="text-center py-16">
                    <MessageCircle className="mx-auto h-16 w-16 text-slate-300 mb-4" />
                    <h4 className="text-xl font-bold text-slate-400 mb-2">No comments yet</h4>
                    <p className="text-slate-500 text-lg max-w-sm mx-auto">
                      Be the first to share your thoughts and start the conversation!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6 lg:h-fit">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4">About the Author</h3>
              <div className="flex items-center space-x-4 mb-4">
                {blog.author.avatar ? (
                  <img
                    src={blog.author.avatar}
                    alt={blog.author.username}
                    className="w-16 h-16 rounded-full object-cover ring-4 ring-white/50 shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center ring-4 ring-white/50 shadow-lg">
                    <User className="w-8 h-8 text-white" />
                  </div>
                )}
                <div>
                  <p className="font-bold text-slate-900 text-lg">
                    {blog.author.firstName} {blog.author.lastName}
                  </p>
                  <p className="text-sm text-slate-500">@{blog.author.username}</p>
                </div>
              </div>
              {blog.author.bio && (
                <p className="text-sm text-slate-600 leading-relaxed mb-4 bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                  {blog.author.bio}
                </p>
              )}
              <Link
                to={`/user/${blog.author._id}`}
                className="inline-flex items-center text-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-semibold"
              >
                View Profile
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4">Contents</h3>
              <div className="space-y-3 text-sm">
                <a href="#introduction" className="flex items-center justify-between p-3 text-slate-600 hover:text-blue-600 hover:bg-white/50 rounded-xl transition-all duration-200 transform hover:scale-105 group">
                  <span>Introduction</span>
                  <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-200" />
                </a>
                <a href="#main-content" className="flex items-center justify-between p-3 text-slate-600 hover:text-blue-600 hover:bg-white/50 rounded-xl transition-all duration-200 transform hover:scale-105 group">
                  <span>Main Content</span>
                  <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-200" />
                </a>
                <a href="#conclusion" className="flex items-center justify-between p-3 text-slate-600 hover:text-blue-600 hover:bg-white/50 rounded-xl transition-all duration-200 transform hover:scale-105 group">
                  <span>Conclusion</span>
                  <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-200" />
                </a>
              </div>
            </div>
            {relatedPosts.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                <h3 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-orange-500" />
                  Related Articles
                </h3>
                <div className="space-y-4">
                  {relatedPosts.slice(0, 3).map((post) => (
                    <Link
                      key={post._id}
                      to={`/blog/${post.slug}`}
                      className="block group hover:bg-white/50 backdrop-blur-sm p-4 rounded-xl transition-all duration-200 transform hover:scale-105 border border-transparent hover:border-white/20"
                    >
                      <div className="flex items-center space-x-3">
                        {post.featuredImage && (
                          <img
                            src={post.featuredImage}
                            alt={post.title}
                            className="w-14 h-14 rounded-xl object-cover flex-shrink-0 shadow-lg group-hover:shadow-xl transition-all duration-200"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors duration-200 truncate leading-tight">
                            {post.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {formatDate(post.publishedAt)}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 rounded-2xl shadow-xl p-6">
              <div className="text-center">
                <Mail className="w-10 h-10 text-white mx-auto mb-3 drop-shadow-lg" />
                <h3 className="text-xl font-bold text-white mb-2">Stay Updated</h3>
                <p className="text-blue-100 text-sm mb-4 leading-relaxed">
                  Get the latest articles and insights delivered directly to your inbox
                </p>
                <div className="flex space-x-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-white/30 bg-white/20 backdrop-blur-sm text-white placeholder-blue-200 border border-white/20"
                  />
                  <button className="px-5 py-3 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all duration-200 transform hover:scale-105 shadow-lg font-semibold text-sm">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>


        </div>
      </div>
    </div>
  );
};

export default BlogDetail;