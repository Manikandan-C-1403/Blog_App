# BlogApp - Full Stack MERN Blog Application

A modern, full-featured blog application built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring user authentication, image uploads with Cloudinary, and a responsive design.

## 🚀 Features

### Core Features
- **User Authentication**: Register, login, logout with JWT tokens
- **Blog Management**: Create, read, update, delete blog posts
- **Rich Text Content**: Support for formatted blog content
- **Image Upload**: Featured images with Cloudinary integration
- **Comments System**: Nested comments and replies
- **User Profiles**: Customizable user profiles with avatars
- **Search & Filter**: Search blogs by title, content, tags, and categories
- **Social Features**: Like posts, follow users, bookmark blogs
- **Responsive Design**: Mobile-first design with TailwindCSS

### Advanced Features
- **Real-time Statistics**: View counts, likes, comments
- **SEO Optimization**: Meta tags and descriptions
- **Draft System**: Save posts as drafts before publishing
- **Categories & Tags**: Organize content effectively
- **Trending Posts**: Algorithm-based trending content
- **User Dashboard**: Manage all your content in one place
- **Follow System**: Follow your favorite authors

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and development server
- **TailwindCSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hook Form** - Form handling with validation
- **Yup** - Schema validation
- **React Hot Toast** - Beautiful notifications
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing
- **Cloudinary** - Image upload and management
- **Multer** - File upload middleware
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **Dotenv** - Environment variable management

## 📁 Project Structure

```
BlogApp/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── auth/        # Authentication components
│   │   │   └── layout/      # Layout components (Navbar, Footer)
│   │   ├── contexts/        # React contexts (Auth)
│   │   ├── pages/           # Page components
│   │   │   ├── auth/        # Authentication pages
│   │   │   └── ...          # Other pages
│   │   ├── App.jsx          # Main App component
│   │   └── main.jsx         # Entry point
│   ├── public/              # Static assets
│   ├── package.json         # Frontend dependencies
│   └── vite.config.js       # Vite configuration
│
├── backend/                 # Node.js backend application
│   ├── models/              # Mongoose models
│   │   ├── User.js          # User model
│   │   ├── Blog.js          # Blog model
│   │   └── Comment.js       # Comment model
│   ├── routes/              # Express routes
│   │   ├── auth.js          # Authentication routes
│   │   ├── blog.js          # Blog routes
│   │   ├── comment.js       # Comment routes
│   │   └── user.js          # User routes
│   ├── middleware/          # Custom middleware
│   │   └── auth.js          # Authentication middleware
│   ├── utils/               # Utility functions
│   │   └── cloudinary.js    # Cloudinary configuration
│   ├── server.js            # Main server file
│   ├── package.json         # Backend dependencies
│   └── .env                 # Environment variables
│
└── README.md               # This file
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Cloudinary account (for image uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd BlogApp
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

4. **Environment Configuration**

   **Backend (.env file in backend folder):**
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/blogapp
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
   CLIENT_URL=http://localhost:3000

   # Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret

   # Email Configuration (Optional)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

   **Frontend (.env file in frontend folder):**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. **Start the Application**

   **Start Backend (from backend folder):**
   ```bash
   npm run dev
   ```

   **Start Frontend (from frontend folder):**
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔧 Configuration

### MongoDB Setup
- **Local MongoDB**: Install MongoDB locally and ensure it's running on port 27017
- **MongoDB Atlas**: Create a cluster and use the connection string in MONGODB_URI

### Cloudinary Setup
1. Create a free account at [Cloudinary](https://cloudinary.com/)
2. Get your Cloud Name, API Key, and API Secret from the dashboard
3. Add these to your backend .env file

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Blog Endpoints
- `GET /api/blogs` - Get all published blogs
- `GET /api/blogs/trending` - Get trending blogs
- `GET /api/blogs/:slug` - Get single blog by slug
- `POST /api/blogs` - Create new blog (auth required)
- `PUT /api/blogs/:id` - Update blog (auth required)
- `DELETE /api/blogs/:id` - Delete blog (auth required)
- `POST /api/blogs/:id/like` - Like/unlike blog (auth required)

### Comment Endpoints
- `GET /api/comments/blog/:blogId` - Get comments for a blog
- `POST /api/comments` - Create comment (auth required)
- `PUT /api/comments/:id` - Update comment (auth required)
- `DELETE /api/comments/:id` - Delete comment (auth required)
- `POST /api/comments/:id/like` - Like/unlike comment (auth required)

### User Endpoints
- `GET /api/users/:id` - Get user profile
- `POST /api/users/:id/follow` - Follow/unfollow user (auth required)
- `GET /api/users/:id/followers` - Get user followers
- `GET /api/users/:id/following` - Get users being followed
- `POST /api/users/bookmark/:blogId` - Bookmark/unbookmark blog (auth required)
- `GET /api/users/bookmarks` - Get user bookmarks (auth required)

## 🎨 UI Components

The application uses a modern, responsive design with:
- **TailwindCSS** for styling
- **Lucide React** for icons
- **Custom components** for reusability
- **Mobile-first** responsive design
- **Dark/Light theme** support (coming soon)

## 🔒 Security Features

- **JWT Authentication** with secure token handling
- **Password hashing** with bcrypt
- **Input validation** with express-validator and yup
- **CORS protection** for cross-origin requests
- **File upload validation** for image uploads
- **XSS protection** through proper data sanitization

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Vercel)
1. Set environment variables in your hosting platform
2. Ensure MongoDB connection string is configured
3. Deploy the backend folder

### Frontend Deployment (Netlify/Vercel)
1. Build the frontend: `npm run build`
2. Deploy the dist folder
3. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- TailwindCSS for the utility-first CSS framework
- MongoDB for the flexible database
- Cloudinary for image management
- All the open-source contributors

## 📞 Support

If you have any questions or need help with setup, please create an issue in the repository or contact the development team.

---

**Happy Blogging! 📝✨**
