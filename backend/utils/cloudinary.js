require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const multer = require('multer');


const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.replace(/['"]/g, '');
const apiKey = process.env.CLOUDINARY_API_KEY?.replace(/['"]/g, '');
const apiSecret = process.env.CLOUDINARY_API_SECRET?.replace(/['"]/g, '');


cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret
});


const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const uploadToCloudinary = (buffer, folder = 'blog-app') => {
  return new Promise((resolve, reject) => {
    const currentConfig = cloudinary.config();
    if (!currentConfig.api_key) {
      console.error('Cloudinary API key not found, reconfiguring...');
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret
      });
    }


    cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 630, crop: 'limit' },
          { quality: 'auto' },
          { fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve({
            url: result.secure_url,
            publicId: result.public_id
          });
        }
      }
    ).end(buffer);
  });
};

const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  upload,
  uploadToCloudinary,
  deleteFromCloudinary
};