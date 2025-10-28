import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Image, Save, Eye, X } from 'lucide-react';
const schema = yup.object({
  title: yup
    .string()
    .required('Title is required')
    .max(200, 'Title cannot exceed 200 characters'),
  content: yup.string().required('Content is required'),
  excerpt: yup
    .string()
    .max(300, 'Excerpt cannot exceed 300 characters'),
  categories: yup.string(),
  tags: yup.string(),
  status: yup.string().oneOf(['draft', 'published']).required()
});

const CreateBlog = () => {
  const [featuredImage, setFeaturedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      status: 'draft'
    }
  });

  const watchedContent = watch('content', '');
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    setFeaturedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };
  const removeImage = () => {
    setFeaturedImage(null);
    setImagePreview('');
    const fileInput = document.getElementById('featuredImage');
    if (fileInput) {
      fileInput.value = '';
    }
  };
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const processedData = {
        ...data,
        categories: data.categories 
          ? data.categories.split(',').map(item => item.trim()).filter(item => item) 
          : [],
        tags: data.tags 
          ? data.tags.split(',').map(item => item.trim()).filter(item => item) 
          : []
      };

      let response;

      if (featuredImage) {
        const formData = new FormData();

        Object.keys(processedData).forEach(key => {
          if (Array.isArray(processedData[key])) {
            processedData[key].forEach(item => {
              formData.append(`${key}[]`, item);
            });
          } else {
            formData.append(key, processedData[key]);
          }
        });

        formData.append('featuredImage', featuredImage);

        response = await axios.post('/blogs', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await axios.post('/blogs', processedData, {
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const successMessage = data.status === 'published' 
        ? 'Blog published successfully!' 
        : 'Blog saved as draft!';
      toast.success(successMessage);
      navigate(`/blog/${response.data.blog.slug}`);

    } catch (error) {
      console.error('Error creating blog:', error);

      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Failed to create blog';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  const handlePreview = () => {
    const previewWindow = window.open('', '_blank');
    previewWindow.document.write(`
      <html>
        <head>
          <title>Blog Preview</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            h1 { color: #333; }
            .content { line-height: 1.6; }
            .image { max-width: 100%; height: auto; margin: 20px 0; }
          </style>
        </head>
        <body>
          <h1>${watch('title') || 'Untitled'}</h1>
          ${imagePreview ? `<img src="${imagePreview}" alt="Featured Image" class="image" />` : ''}
          <div class="content">${watchedContent.replace(/\n/g, '<br>')}</div>
        </body>
      </html>
    `);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Create New Blog Post</h1>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                {...register('title')}
                type="text"
                className={`input-field ${errors.title ? 'border-red-500' : ''}`}
                placeholder="Enter your blog title..."
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Featured Image
              </label>
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Image className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-2">
                    <label htmlFor="featuredImage" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        Upload a featured image
                      </span>
                      <input
                        id="featuredImage"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              <textarea
                {...register('content')}
                rows={15}
                className={`input-field ${errors.content ? 'border-red-500' : ''}`}
                placeholder="Write your blog content here..."
              />
              {errors.content && (
                <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 mb-2">
                Excerpt
              </label>
              <textarea
                {...register('excerpt')}
                rows={3}
                className={`input-field ${errors.excerpt ? 'border-red-500' : ''}`}
                placeholder="Brief description of your blog post..."
              />
              {errors.excerpt && (
                <p className="mt-1 text-sm text-red-600">{errors.excerpt.message}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Optional. If not provided, it will be auto-generated from content.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="categories" className="block text-sm font-medium text-gray-700 mb-2">
                  Categories
                </label>
                <input
                  {...register('categories')}
                  type="text"
                  className="input-field"
                  placeholder="Technology, Lifestyle, Travel"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Separate multiple categories with commas
                </p>
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                  Tags
                </label>
                <input
                  {...register('tags')}
                  type="text"
                  className="input-field"
                  placeholder="react, javascript, web development"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Separate multiple tags with commas
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    {...register('status')}
                    type="radio"
                    value="draft"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Save as Draft</span>
                </label>
                <label className="flex items-center">
                  <input
                    {...register('status')}
                    type="radio"
                    value="published"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Publish Now</span>
                </label>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handlePreview}
                className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>Preview</span>
              </button>

              <div className="flex space-x-4 sm:ml-auto">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center space-x-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>{watch('status') === 'published' ? 'Publish' : 'Save Draft'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateBlog;