import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn, Chrome } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Login = ({ setIsLogin }) => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    console.log("🔥 Form submission started");
    e.preventDefault();
    console.log("🔥 Form data:", formData);
    
    // Basic validation
    if (!formData.email || !formData.password) {
      console.log("❌ Missing email or password");
      setErrors({ general: 'Please fill in all fields' });
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    console.log("🔥 Making API request to /auth/login");

    try {
      const response = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password
      });
      
      console.log("✅ API Response received:", response.data);
      
      if (response.data.success) {
        console.log("✅ Login successful!");
        
        // Store tokens
        if (response.data.accessToken) {
          localStorage.setItem('accessToken', response.data.accessToken);
          localStorage.setItem('token', response.data.accessToken);
          console.log("✅ Access token stored");
        }
        
        if (response.data.refreshToken) {
          localStorage.setItem('refreshToken', response.data.refreshToken);
          console.log("✅ Refresh token stored");
        }
        
        if (response.data.user) {
          localStorage.setItem('user', JSON.stringify(response.data.user));
          console.log("✅ User data stored");
        }
        
        console.log("🚀 Navigating to /groups");
        navigate('/groups');
      } else {
        console.log("❌ Login unsuccessful:", response.data.message);
        setErrors({ general: response.data.message || 'Login failed' });
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      console.error("❌ Error response:", error.response?.data);
      console.error("❌ Error status:", error.response?.status);
      
      if (error.response?.data?.errors) {
        const errorObj = {};
        error.response.data.errors.forEach(err => {
          errorObj[err.path] = err.msg;
        });
        setErrors(errorObj);
      } else if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      } else if (error.code === 'ECONNREFUSED') {
        setErrors({ general: 'Cannot connect to server. Please make sure the backend is running.' });
      } else {
        setErrors({ general: 'Login failed. Please try again.' });
      }
    } finally {
      console.log("🔥 Setting loading to false");
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    console.log("🔥 Google login clicked");
    localStorage.setItem('redirectAfterAuth', window.location.pathname);
    window.location.href = 'http://localhost:5000/api/auth/google';
  };

  const handleForgotPassword = () => {
    console.log("Forgot password clicked");
    alert("Forgot password functionality will be implemented soon!");
  };

  // Check if form is valid
  const isFormValid = formData.email.trim() && formData.password.trim();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Log in</h2>
        <p className="text-gray-600">Welcome back! Please sign in to your account</p>
      </div>

      {/* Error Display */}
      {errors.general && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm"
        >
          {errors.general}
        </motion.div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email Field */}
        <div className="space-y-2">
          <label className="text-base font-medium text-gray-900">Email</label>
          <div className="relative group">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-white border-2 ${
                errors.email ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-400 focus:ring-blue-100'
              } rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 transition-all duration-200`}
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-xl opacity-0 group-focus-within:opacity-100 blur-sm transition-opacity duration-300 -z-10"></div>
          </div>
          {errors.email && (
            <p className="text-red-500 text-sm">{errors.email}</p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label className="text-base font-medium text-gray-900">Password</label>
          <div className="relative group">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-3 pr-12 bg-white border-2 ${
                errors.password ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-400 focus:ring-blue-100'
              } rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 transition-all duration-200`}
              placeholder="Enter your password"
              required
              disabled={isLoading}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-4 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              )}
            </button>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-xl opacity-0 group-focus-within:opacity-100 blur-sm transition-opacity duration-300 -z-10"></div>
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm">{errors.password}</p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center space-x-2 cursor-pointer group">
            <input
              type="checkbox"
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={isLoading}
            />
            <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">Remember me</span>
          </label>
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm text-gray-600 hover:text-gray-800 transition-colors relative group"
            disabled={isLoading}
          >
            Forgot password?
            <div className="absolute bottom-0 left-0 w-0 h-px bg-gray-800 transition-all duration-300 group-hover:w-full"></div>
          </button>
        </div>

        {/* Login Button */}
        <motion.button
          type="submit"
          disabled={isLoading || !isFormValid}
          whileHover={{ scale: (isLoading || !isFormValid) ? 1 : 1.02 }}
          whileTap={{ scale: (isLoading || !isFormValid) ? 1 : 0.98 }}
          className={`relative w-full py-3.5 px-4 font-semibold text-lg rounded-xl transition-all duration-200 group overflow-hidden ${
            isLoading || !isFormValid 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <div className={`absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl opacity-0 transition-opacity duration-300 ${
            !isLoading && isFormValid ? 'group-hover:opacity-100' : ''
          } blur-sm`}></div>
          <div className="relative">
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Signing in...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <LogIn className="w-5 h-5" />
                <span>Log in</span>
              </div>
            )}
          </div>
        </motion.button>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-base">
            <span className="px-4 bg-gray-50 text-gray-500">Or continue with</span>
          </div>
        </div>

        {/* Google Button */}
        <motion.button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          whileHover={{ scale: isLoading ? 1 : 1.02 }}
          whileTap={{ scale: isLoading ? 1 : 0.98 }}
          className="relative w-full py-3.5 px-4 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-lg rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 flex items-center justify-center space-x-3 group overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-red-400/20 via-yellow-400/20 via-green-400/20 to-blue-400/20 rounded-xl opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-300"></div>
          <div className="relative flex items-center space-x-3">
            <Chrome className="w-5 h-5" />
            <span>Continue with Google</span>
          </div>
        </motion.button>
      </form>

      {/* Sign Up Link */}
      <div className="text-center">
        <p className="text-gray-600">
          Don't have an account?{' '}
          <button
            onClick={() => setIsLogin(false)}
            className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
            disabled={isLoading}
          >
            Create account
          </button>
        </p>
      </div>
    </motion.div>
  );
};

export default Login;
