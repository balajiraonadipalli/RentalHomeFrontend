import { BASE_URL } from '../config/api.config';

/**
 * Get the full image URL
 * Supports both Cloudinary URLs (full URLs) and legacy local paths
 */
export const getImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return 'https://via.placeholder.com/300x200?text=No+Image';
  }
  
  // If it's already a full URL (Cloudinary), return as is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // Otherwise, it's a local path, prepend BASE_URL
  return `${BASE_URL}${imageUrl}`;
};

export default { getImageUrl };

