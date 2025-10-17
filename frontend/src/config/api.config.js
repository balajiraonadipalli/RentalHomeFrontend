import { Platform } from 'react-native';

// ========================================
// API Configuration
// ========================================

/**
 * To test on a PHYSICAL DEVICE:
 * 1. Find your computer's IP address:
 *    - Windows: Run `ipconfig` and look for IPv4 Address
 *    - Mac/Linux: Run `ifconfig` or `ip addr`
 * 2. Replace 'YOUR_COMPUTER_IP' below with your actual IP
 * 3. Set USE_PHYSICAL_DEVICE to true
 * 
 * Example: const PHYSICAL_DEVICE_IP = '192.168.1.100';
 */

const USE_PHYSICAL_DEVICE = true; // Set to true when testing on physical device
const PHYSICAL_DEVICE_IP = '10.91.255.6'; // Your system IP address - Update this with your actual IP
const API_PORT = '5000'; // Backend server port
const USE_RENDER_IN_DEV = true; // Set to true to test with deployed backend

const getApiUrl = () => {
  // ALWAYS use Render backend for now (since it's deployed)
  // This ensures both development testing and production APK work
  console.log(`🔗 Using Render backend: https://renatalhomebackend.onrender.com/api`);
  console.log(`🌍 Environment: ${__DEV__ ? 'Development' : 'Production'}`);
  console.log(`📱 Platform: ${Platform.OS}`);
  return 'https://renatalhomebackend.onrender.com/api';
  
  /* 
  // Uncomment this section if you want to test with local backend:
  
  if (__DEV__ && !USE_RENDER_IN_DEV) {
    if (USE_PHYSICAL_DEVICE) {
      console.log(`🔗 Using physical device API: http://${PHYSICAL_DEVICE_IP}:5000/api`);
      return `http://${PHYSICAL_DEVICE_IP}:5000/api`;
    }
    if (Platform.OS === 'android') {
      console.log(`🔗 Using Android emulator API: http://10.0.2.2:5000/api`);
      return 'http://10.0.2.2:5000/api';
    }
    console.log(`🔗 Using localhost API: http://localhost:5000/api`);
    return 'http://localhost:5000/api';
  }
  
  return 'https://renatalhomebackend.onrender.com/api';
  */
};

export const API_BASE_URL = getApiUrl();

// Base URL for images and static files (without /api)
const getBaseUrl = () => {
  // ALWAYS use Render for images (since backend is deployed)
  return 'https://renatalhomebackend.onrender.com';
};

export const BASE_URL = getBaseUrl();

export default {
  API_BASE_URL,
  BASE_URL,
  USE_PHYSICAL_DEVICE,
  PHYSICAL_DEVICE_IP,
  API_PORT
};

