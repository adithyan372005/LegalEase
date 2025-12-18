import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axiosClient.post('/auth/login', formData);
      const { access_token, user } = response.data;
      
      login(user, access_token);
      
      // Redirect based on role
      switch (user.role) {
        case 'admin':
          navigate('/admin/upload-verdict');
          break;
        case 'lawyer':
          navigate('/lawyer/dashboard');
          break;
        case 'client':
          navigate('/client/submit-case');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen legal-ai-background">
      {/* Main content - centered vertically and horizontally */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="max-w-lg w-full animate-slide-up">
          <div className="card-premium p-10 shadow-4xl">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 mx-auto mb-6 luxury-gradient rounded-3xl flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-3xl">⚖</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Welcome to LegalEase</h1>
            <p className="text-lg text-gray-600">Your premium legal intelligence platform</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl animate-slide-up">
              <div className="flex items-center">
                <span className="text-red-500 mr-2">⚠️</span>
                {error}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="relative group">
                <div className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors duration-200">
                  📧
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full pl-14 pr-6 py-5 bg-gray-50/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-indigo-200/50 focus:border-indigo-500 focus:bg-white transition-all duration-300 text-lg"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors duration-200">
                  🔒
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full pl-14 pr-6 py-5 bg-gray-50/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-indigo-200/50 focus:border-indigo-500 focus:bg-white transition-all duration-300 text-lg"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 px-8 luxury-gradient text-white rounded-2xl font-semibold text-lg shadow-2xl hover:shadow-3xl hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-indigo-200"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span className="mr-2">🚀</span>
                  Sign in
                </div>
              )}
            </button>

            <div className="text-center pt-6 border-t border-gray-100">
              <span className="text-gray-600 text-base">
                Don't have an account?{' '}
                <Link 
                  to="/signup" 
                  className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline transition-all duration-200"
                >
                  Create Account
                </Link>
              </span>
            </div>
          </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;