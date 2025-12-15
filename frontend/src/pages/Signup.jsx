import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'client',
    experience: '',
    location: '',
    specialization: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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
    setSuccess('');

    try {
      const submitData = {
        ...formData,
        experience: formData.experience ? parseInt(formData.experience) : 0
      };
      
      await axiosClient.post('/auth/signup', submitData);
      setSuccess('Account created successfully! Please login.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      {/* Hero Section */}
      <div 
        className="section-spacing hero-gradient relative"
        style={{
          backgroundImage: 'url(/assets/bg-main.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Dark overlay */}
        <div className="bg-overlay-dark"></div>
        
        <div className="content-container text-center relative z-10">
          <div className="animate-fade-in">
            <h1 className="heading-page text-white mb-4">
              Join LegalEase
            </h1>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Start your journey with AI-powered legal assistance
            </p>
          </div>
        </div>
      </div>

      {/* Signup Form Section */}
      <div className="flex-1 py-16 px-4 page-background">
        <div className="max-w-4xl mx-auto animate-slide-up">
          <div className="card-floating overflow-hidden">
          <div className="lg:flex">
            {/* Left side - Welcome content */}
            <div className="lg:w-1/2 bg-gradient-to-br from-indigo-500 to-cyan-500 p-8 lg:p-12 text-white">
              <div className="h-full flex flex-col justify-center">
                <div className="w-16 h-16 mb-6 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <span className="text-white font-bold text-2xl">⚖</span>
                </div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-6">
                  Join LegalEase Today
                </h1>
                <p className="text-lg text-white/90 mb-8">
                  Get access to AI-powered legal predictions, case analysis, and connect with the best lawyers for your needs.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3">
                      🤖
                    </div>
                    <span>AI-Powered Case Analysis</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3">
                      👥
                    </div>
                    <span>Expert Lawyer Recommendations</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3">
                      📊
                    </div>
                    <span>Real-time Case Insights</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Form */}
            <div className="lg:w-1/2 p-8 lg:p-12">
              <div className="text-center mb-8 lg:hidden">
                <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
                <p className="mt-2 text-gray-600">Join the LegalEase community</p>
              </div>
              
              <div className="hidden lg:block mb-8">
                <h2 className="heading-section">Create Account</h2>
                <p className="text-subtle">Fill in your details to get started</p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl animate-slide-up">
                  <div className="flex items-center">
                    <span className="text-red-500 mr-2">⚠️</span>
                    {error}
                  </div>
                </div>
              )}
              
              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl animate-slide-up">
                  <div className="flex items-center">
                    <span className="text-green-500 mr-2">✅</span>
                    {success}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                      👤
                    </div>
                    <input
                      name="name"
                      type="text"
                      required
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                      placeholder="Full Name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                      📧
                    </div>
                    <input
                      name="email"
                      type="email"
                      required
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                      placeholder="Email Address"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                      🔒
                    </div>
                    <input
                      name="password"
                      type="password"
                      required
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                      placeholder="Password"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                      🎯
                    </div>
                    <select
                      name="role"
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300 appearance-none"
                      value={formData.role}
                      onChange={handleChange}
                    >
                      <option value="client">Client</option>
                      <option value="lawyer">Lawyer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    📍
                  </div>
                  <input
                    name="location"
                    type="text"
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                    placeholder="Location (Optional)"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>

                {formData.role === 'lawyer' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up">
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                        📅
                      </div>
                      <input
                        name="experience"
                        type="number"
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                        placeholder="Years of Experience"
                        value={formData.experience}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                        ⚖️
                      </div>
                      <input
                        name="specialization"
                        type="text"
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                        placeholder="Specialization (e.g., Criminal Law)"
                        value={formData.specialization}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                      Creating Account...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <span className="mr-2">🎉</span>
                      Create Account
                    </div>
                  )}
                </button>

                <div className="text-center">
                  <span className="text-subtle">
                    Already have an account?{' '}
                    <Link 
                      to="/login" 
                      className="font-medium text-indigo-600 hover:text-indigo-500 hover:underline transition-colors duration-200"
                    >
                      Sign in
                    </Link>
                  </span>
                </div>
              </form>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;