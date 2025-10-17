import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Auth APIs
export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const register = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

export const getCurrentUser = async (token) => {
  setAuthToken(token);
  const response = await api.get('/auth/me');
  return response.data;
};

// Property APIs
export const getProperties = async (filters = {}) => {
  const response = await api.get('/properties', { params: filters });
  return response.data;
};

export const getProperty = async (id) => {
  const response = await api.get(`/properties/${id}`);
  return response.data;
};

export const createProperty = async (propertyData, token) => {
  console.log('📡 [API] createProperty called');
  console.log('📡 [API] Property data:', propertyData);
  console.log('📡 [API] Token:', token ? 'Present' : 'Missing');
  
  setAuthToken(token);
  const formData = new FormData();
  
  // Add images to form data
  if (propertyData.images && propertyData.images.length > 0) {
    console.log('📡 [API] Adding images to FormData:', propertyData.images.length);
    propertyData.images.forEach((image, index) => {
      const imageData = {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.fileName || `image_${index}.jpg`
      };
      console.log(`📡 [API] Image ${index + 1}:`, imageData);
      formData.append('images', imageData);
    });
  }
  
  // Remove images from propertyData and add as JSON
  const { images, ...restData } = propertyData;
  const dataString = JSON.stringify(restData);
  console.log('📡 [API] Data field:', dataString);
  formData.append('data', dataString);
  
  console.log('📡 [API] FormData prepared, sending POST request...');
  console.log('📡 [API] API base URL:', api.defaults.baseURL);
  console.log('📡 [API] Request headers:', api.defaults.headers);
  
  try {
    const response = await api.post('/properties', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    console.log('📡 [API] Response received:', response.status, response.data);
    return response.data;
  } catch (error) {
    console.error('📡 [API] Request failed:', error);
    console.error('📡 [API] Error code:', error.code);
    console.error('📡 [API] Error message:', error.message);
    console.error('📡 [API] Error response:', error.response);
    throw error;
  }
};

export const updateProperty = async (id, propertyData, token) => {
  setAuthToken(token);
  const formData = new FormData();
  
  // Add new images to form data if any
  if (propertyData.newImages && propertyData.newImages.length > 0) {
    propertyData.newImages.forEach((image, index) => {
      formData.append('images', {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.fileName || `image_${index}.jpg`
      });
    });
  }
  
  // Remove newImages from propertyData and add as JSON
  const { newImages, ...restData } = propertyData;
  formData.append('data', JSON.stringify(restData));
  
  const response = await api.put(`/properties/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  
  return response.data;
};

export const deleteProperty = async (id, token) => {
  setAuthToken(token);
  const response = await api.delete(`/properties/${id}`);
  return response.data;
};

export const getMyProperties = async (token) => {
  setAuthToken(token);
  const response = await api.get('/properties/user/my-properties');
  return response.data;
};

// Booking APIs
export const getBookings = async (token, filters = {}) => {
  setAuthToken(token);
  const response = await api.get('/bookings', { params: filters });
  return response.data;
};

export const getBooking = async (id, token) => {
  setAuthToken(token);
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

export const createBooking = async (bookingData, token) => {
  setAuthToken(token);
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const updateBooking = async (id, bookingData, token) => {
  setAuthToken(token);
  const response = await api.put(`/bookings/${id}`, bookingData);
  return response.data;
};

export const cancelBooking = async (id, reason, token) => {
  setAuthToken(token);
  const response = await api.put(`/bookings/${id}`, {
    status: 'cancelled',
    cancellationReason: reason
  });
  return response.data;
};

export default api;

