import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const ClientCaseForm = () => {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please enter a case description');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('[DEBUG] Submitting case with description length:', description.trim().length);
      
      const response = await axiosClient.post('/clients/submit-case', {
        description: description.trim()
      });
      
      console.log('[DEBUG] Case submission response:', response.data);
      console.log('[DEBUG] Navigating to results page...');
      
      // Navigate to results page with data
      navigate('/client/results', { state: { results: response.data } });
    } catch (err) {
      console.error('[ERROR] Case submission failed:', err);
      console.error('[ERROR] Error response:', err.response?.data);
      setError(err.response?.data?.detail || 'Failed to submit case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center">
            <span className="text-white font-bold text-2xl">📝</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-4">
            Submit Your Case
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Describe your legal situation in detail. Our AI will analyze your case and provide predictions 
            about the case type, win probability, expected duration, and recommend the best lawyers for your case.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl animate-slide-up">
            <div className="flex items-center">
              <span className="text-red-500 mr-3 text-xl">⚠️</span>
              <div>
                <h4 className="font-medium">Error</h4>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="relative">
            <label htmlFor="description" className="block text-lg font-semibold text-gray-900 mb-4">
              <span className="mr-2">📋</span>
              Case Description *
            </label>
            <div className="relative">
              <textarea
                id="description"
                rows={10}
                className="w-full px-6 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300 resize-none"
                placeholder="Please provide a detailed description of your legal situation. Include relevant facts, circumstances, and any specific legal concerns you have. The more details you provide, the better our AI can analyze your case..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <div className="absolute bottom-4 right-4 text-sm text-gray-400">
                {description.length} characters
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-500 flex items-center">
              <span className="mr-2">💡</span>
              Be as detailed as possible. Include dates, parties involved, and specific legal concerns for the most accurate analysis.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={() => setDescription('')}
              className="btn-ghost"
            >
              <span className="mr-2">🗑️</span>
              Clear Form
            </button>
            <button
              type="submit"
              disabled={loading || !description.trim()}
              className="btn-primary px-8 py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                  Analyzing Case...
                </div>
              ) : (
                <div className="flex items-center">
                  <span className="mr-2">🚀</span>
                  Submit Case for Analysis
                </div>
              )}
            </button>
          </div>
        </form>

        {/* How it works section */}
        <div className="mt-12 bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-200 rounded-xl p-6">
          <h3 className="text-xl font-bold text-primary-800 mb-4 flex items-center">
            <span className="mr-3 text-2xl">⚡</span>
            How Our AI Analysis Works
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="bg-white rounded-lg p-4 border border-primary-100">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-xl">🤖</span>
              </div>
              <h4 className="font-semibold text-primary-800 mb-2">AI Analysis</h4>
              <p className="text-primary-700">Advanced machine learning analyzes your case description</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-primary-100">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-xl">🏷️</span>
              </div>
              <h4 className="font-semibold text-primary-800 mb-2">Case Classification</h4>
              <p className="text-primary-700">Predicts case type: Civil, Criminal, Family, or Corporate</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-primary-100">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-xl">⚖️</span>
              </div>
              <h4 className="font-semibold text-primary-800 mb-2">Success Prediction</h4>
              <p className="text-primary-700">Estimates win probability and expected duration</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-primary-100">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-xl">👥</span>
              </div>
              <h4 className="font-semibold text-primary-800 mb-2">Lawyer Matching</h4>
              <p className="text-primary-700">Recommends best lawyers based on similar case track records</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientCaseForm;