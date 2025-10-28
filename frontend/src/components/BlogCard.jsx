import { Link } from 'react-router-dom';
import { Clock, Heart, MessageCircle, Eye, Calendar, User, Tag, Folder } from 'lucide-react';

const BlogCard = ({ blog, showAuthor = true, showStats = true, variant = 'default' }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
  };

  const stripHtml = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  if (variant === 'compact') {
    return (
      <div className="flex space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-200">
        <div className="flex-1">
          <Link
            to={`/blog/${blog.slug}`}
            className="font-medium text-gray-900 hover:text-blue-600 transition-colors line-clamp-2 text-sm leading-tight"
          >
            {blog.title}
          </Link>
          {showAuthor && (
            <div className="flex items-center space-x-2 mt-2 text-xs text-gray-500">
              <span className="font-medium">{blog.author.firstName} {blog.author.lastName}</span>
              {showStats && (
                <>
                  <span>•</span>
                  <div className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                    <Heart className="h-3 w-3" />
                    <span>{blog.likeCount || blog.likes?.length || 0}</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        {blog.featuredImage && (
          <div className="flex-shrink-0">
            <img
              src={blog.featuredImage}
              alt={blog.title}
              className="w-12 h-12 object-cover rounded-lg ring-1 ring-gray-200"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <article className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200 overflow-hidden hover:border-gray-300 group">
      <div className="flex h-48">
        {blog.featuredImage && (
          <div className="w-2/5 overflow-hidden">
            <Link to={`/blog/${blog.slug}`}>
              <img
                src={blog.featuredImage}
                alt={blog.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </Link>
          </div>
        )}
        <div className={`${blog.featuredImage ? 'w-3/5' : 'w-full'} p-5 flex flex-col justify-between`}>
          <div>
            {showAuthor && (
              <div className="flex items-center space-x-3 mb-3">
                <Link
                  to={`/user/${blog.author._id}`}
                  className="flex items-center space-x-2 hover:text-blue-600 transition-colors text-gray-600 group/author"
                >
                  {blog.author.avatar ? (
                    <img
                      src={blog.author.avatar}
                      alt={blog.author.username}
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-transparent group-hover/author:ring-blue-200 transition-all duration-200"
                    />
                  ) : (
                    <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center ring-2 ring-transparent group-hover/author:ring-blue-200 transition-all duration-200">
                      <span className="text-xs font-medium text-gray-700">
                        {blog.author.firstName?.[0] || blog.author.username?.[0]}
                      </span>
                    </div>
                  )}
                  <span className="font-medium text-gray-900 text-sm">
                    {blog.author.firstName} {blog.author.lastName}
                  </span>
                </Link>
                <span className="text-gray-400">•</span>
                <div className="flex items-center space-x-1 text-gray-500 text-sm">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(blog.publishedAt || blog.createdAt)}</span>
                </div>
              </div>
            )}

            <Link to={`/blog/${blog.slug}`}>
              <h3 className="text-lg font-bold text-gray-900 mb-2 hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
                {blog.title}
              </h3>
            </Link>

            <p className="text-gray-600 mb-3 line-clamp-2 text-sm leading-relaxed">
              {blog.excerpt || truncateText(stripHtml(blog.content), 120)}
            </p>
            {(blog.categories?.length > 0 || blog.tags?.length > 0) && (
              <div className="flex flex-wrap gap-1 mb-3">
                {blog.categories?.slice(0, 2).map((category, index) => (
                  <Link
                    key={index}
                    to={`/search?category=${encodeURIComponent(category)}`}
                    className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                  >
                    <Folder className="w-2 h-2 mr-1" />
                    {category}
                  </Link>
                ))}
                {blog.tags?.slice(0, 1).map((tag, index) => (
                  <Link
                    key={index}
                    to={`/search?tag=${encodeURIComponent(tag)}`}
                    className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    <Tag className="w-2 h-2 mr-1" />
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {showStats && (
            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 hover:text-gray-700 transition-colors">
                  <Clock className="h-3 w-3" />
                  <span>{blog.readTime || 5}m</span>
                </div>
                <div className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                  <Heart className="h-3 w-3" />
                  <span>{blog.likeCount || blog.likes?.length || 0}</span>
                </div>
                <div className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                  <MessageCircle className="h-3 w-3" />
                  <span>{blog.commentCount || blog.comments?.length || 0}</span>
                </div>
                <div className="flex items-center space-x-1 hover:text-green-500 transition-colors">
                  <Eye className="h-3 w-3" />
                  <span>{blog.views || 0}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default BlogCard;