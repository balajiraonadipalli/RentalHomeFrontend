import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as loginAPI, register as registerAPI, getCurrentUser } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user from storage on app start
    loadUserFromStorage();
  }, []);

  const loadUserFromStorage = async () => {
    try {
      console.log('📱 Loading user from AsyncStorage...');
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedToken && storedUser) {
        console.log('✅ User data found in storage');
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } else {
        console.log('ℹ️  No user data in storage');
      }
    } catch (error) {
      console.error('❌ Error loading user from storage:', error);
      console.error('Error details:', error.message);
      // Don't crash app if storage fails, just continue as logged out
    } finally {
      console.log('✅ Auth initialization complete');
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await loginAPI(email, password);
      
      if (response.success) {
        const { user: userData, token: userToken } = response.data;
        
        await AsyncStorage.setItem('token', userToken);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        
        setToken(userToken);
        setUser(userData);
        
        return { success: true };
      }
      
      return { success: false, message: response.message };
    } catch (error) {
      console.error('Login error details:', error);
      console.error('Error response:', error.response?.data);
      
      // Better error messages
      let errorMessage = 'Login failed';
      
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        errorMessage = 'Cannot connect to server. Make sure backend is running.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = error.response.data.errors[0]?.msg || 'Validation failed';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        success: false, 
        message: errorMessage
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      console.log('🚀 Starting registration...');
      console.log('📧 Email:', email);
      console.log('👤 Name:', name);
      
      const response = await registerAPI(name, email, password);
      console.log('✅ Registration API response:', response);
      
      if (response.success) {
        const { user: userData, token: userToken } = response.data;
        
        await AsyncStorage.setItem('token', userToken);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        
        setToken(userToken);
        setUser(userData);
        
        console.log('🎉 Registration successful!');
        return { success: true };
      }
      
      console.log('❌ Registration failed:', response.message);
      return { success: false, message: response.message };
    } catch (error) {
      console.error('💥 Registration error details:', error);
      console.error('📡 Error response:', error.response?.data);
      console.error('🔗 Error code:', error.code);
      console.error('📝 Error message:', error.message);
      
      // Better error messages
      let errorMessage = 'Registration failed';
      
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        errorMessage = 'Cannot connect to server. Make sure backend is running on port 5000.';
      } else if (error.code === 'ECONNREFUSED') {
        errorMessage = 'Connection refused. Backend server is not running.';
      } else if (error.code === 'ENOTFOUND') {
        errorMessage = 'Cannot find server. Check your API URL configuration.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = error.response.data.errors[0]?.msg || 'Validation failed';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      console.log('🚨 Final error message:', errorMessage);
      
      return { 
        success: false, 
        message: errorMessage
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const updateUser = async () => {
    try {
      if (token) {
        const response = await getCurrentUser(token);
        if (response.success) {
          const userData = response.data.user;
          await AsyncStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
        }
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!token
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

