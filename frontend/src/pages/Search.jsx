import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search as SearchIcon, Filter } from 'lucide-react';
import BlogList from '../components/BlogList';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ categories: [], tags: [] });
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const [searchForm, setSearchForm] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    tag: searchParams.get('tag') || '',
    author: searchParams.get('author') || '',
    sort: searchParams.get('sort') || 'createdAt',
    order: searchParams.get('order') || 'desc'
  });

  const performSearch = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      Object.entries(searchForm).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      if (page > 1) params.append('page', page);

      const response = await axios.get(`/blogs/search?${params.toString()}`);
      setSearchResults(response.data.blogs);
      setPagination(response.data.pagination);
      setFilters(response.data.filters);

      setSearchParams(params);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch(1);
  };

  const handleInputChange = (e) => {
    setSearchForm({
      ...searchForm,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    setSearchForm({
      q: '',
      category: '',
      tag: '',
      author: '',
      sort: 'createdAt',
      order: 'desc'
    });
    setSearchParams({});
    setSearchResults([]);
  };


  useEffect(() => {
    if (searchParams.get('q') || searchParams.get('category') || searchParams.get('tag') || searchParams.get('author')) {
      performSearch(1);
    }
  }, []);

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="w-full px-6 sm:px-12 lg:px-20">
        <div className="bg-gray-900 rounded-lg shadow-lg border border-gray-700 p-6 mb-6">
          <h1 className="text-3xl font-bold text-white mb-6 flex items-center">
            <SearchIcon className="mr-3" />
            Search Blogs
          </h1>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  name="q"
                  value={searchForm.q}
                  onChange={handleInputChange}
                  placeholder="Search blogs by title, content, or excerpt..."
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white placeholder-gray-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-white text-black rounded-lg hover:bg-gray-200 disabled:opacity-50 flex items-center font-medium"
              >
                <SearchIcon className="w-4 h-4 mr-2" />
                {loading ? 'Searching...' : 'Search'}
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 border border-gray-600 rounded-lg hover:bg-gray-800 flex items-center text-gray-300"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </button>
            </div>
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    name="category"
                    value={searchForm.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Categories</option>
                    {filters.categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tag</label>
                  <select
                    name="tag"
                    value={searchForm.tag}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Tags</option>
                    {filters.tags.map(tag => (
                      <option key={tag} value={tag}>{tag}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                  <input
                    type="text"
                    name="author"
                    value={searchForm.author}
                    onChange={handleInputChange}
                    placeholder="Author name..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                  <select
                    name="sort"
                    value={searchForm.sort}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="createdAt">Date Created</option>
                    <option value="title">Title</option>
                    <option value="readTime">Read Time</option>
                  </select>
                </div>

                <div className="md:col-span-2 lg:col-span-4 flex justify-between">
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="order"
                        value="desc"
                        checked={searchForm.order === 'desc'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      Newest First
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="order"
                        value="asc"
                        checked={searchForm.order === 'asc'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      Oldest First
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          {pagination.totalBlogs !== undefined && (
            <div className="mb-6 pb-4 border-b border-gray-200">
              <p className="text-gray-600">
                Found {pagination.totalBlogs} blog{pagination.totalBlogs !== 1 ? 's' : ''}
                {searchForm.q && ` for "${searchForm.q}"`}
              </p>
            </div>
          )}

          <BlogList 
            blogs={searchResults}
            loading={loading}
            pagination={pagination}
            onPageChange={performSearch}
            variant="list"
            emptyMessage="No blogs found. Try adjusting your search terms or filters."
            emptyAction={
              <div className="mt-4">
                <SearchIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default Search;