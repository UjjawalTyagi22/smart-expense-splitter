import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// ✅ Better request interceptor
api.interceptors.request.use(
  config => {
    // Skip token for auth routes
    if (config.url === '/auth/login' || config.url === '/auth/register') {
      return config;
    }

    // Get token from localStorage
    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    
    if (token) {
      // ✅ Clean the token (remove Bearer prefix if it exists)
      const cleanToken = token.replace('Bearer ', '');
      config.headers['Authorization'] = `Bearer ${cleanToken}`;
      console.log('🔐 Token attached to request:', config.method.toUpperCase(), config.url);
      console.log('🔑 Token preview:', cleanToken.substring(0, 20) + '...');
    } else {
      console.log('⚠️ No token found for request:', config.method.toUpperCase(), config.url);
    }
    
    return config;
  },
  error => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// ✅ Simplified response interceptor - just redirect on 401
api.interceptors.response.use(
  response => {
    console.log('✅ API Success:', response.config.method.toUpperCase(), response.config.url, response.status);
    return response;
  },
  error => {
    console.error('❌ API Error:', error.response?.status, error.response?.data?.message || error.message);
    
    if (error.response?.status === 401) {
      console.log('❌ 401 Unauthorized - Clearing storage and redirecting to login');
      alert('Your session has expired. Please login again.');
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;
