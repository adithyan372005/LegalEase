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
    <div className="min-h-screen legal-ai-background">
      {/* Main Content Section */}
      <div className="relative z-10 content-container py-16">
        <div className="max-w-5xl mx-auto">
          {/* Header Card */}
          <div className="card-luxury p-12 mb-8 text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-6 luxury-gradient rounded-3xl flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-3xl">📝</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Submit Your Legal Case
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Experience AI-powered legal analysis. Get intelligent predictions, case classifications, and expert lawyer recommendations.
            </p>
          </div>

          <div className="card-luxury p-12 animate-slide-up">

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

            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="relative">
                <label htmlFor="description" className="block text-2xl font-bold text-gray-900 mb-6">
                  <span className="mr-3">📋</span>
                  Case Description
                </label>
                <div className="relative group">
                  <textarea
                    id="description"
                    rows={12}
                    className="w-full px-8 py-6 bg-gray-50/80 backdrop-blur-sm border-2 border-gray-200/50 rounded-3xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-indigo-200/50 focus:border-indigo-500 focus:bg-white transition-all duration-300 resize-none text-lg leading-relaxed shadow-inner"
                    placeholder="Describe your legal situation in comprehensive detail. Include all relevant facts, dates, parties involved, circumstances, and specific legal concerns. The more information you provide, the more accurate our AI analysis will be..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                  <div className="absolute bottom-6 right-6 text-sm text-gray-500 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full">
                    {description.length} characters
                  </div>
                </div>
                <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
                  <p className="text-sm text-indigo-800 flex items-center">
                    <span className="mr-3 text-lg">💡</span>
                    <strong>Pro Tip:</strong> Include specific dates, parties involved, legal documents, and your desired outcome for the most comprehensive analysis.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
                <button
                  type="button"
                  onClick={() => setDescription('')}
                  className="px-8 py-4 bg-gray-100 text-gray-700 rounded-2xl font-semibold text-lg hover:bg-gray-200 hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-gray-200"
                >
                  <span className="mr-2">🗑️</span>
                  Clear Form
                </button>
                <button
                  type="submit"
                  disabled={loading || !description.trim()}
                  className="px-12 py-4 luxury-gradient text-white rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-indigo-200"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent mr-3"></div>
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
            <div className="mt-16 bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 border-2 border-indigo-100/50 rounded-3xl p-8 shadow-inner">
              <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center flex items-center justify-center">
                <span className="mr-4 text-4xl">⚡</span>
                How Our AI Analysis Works
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200/50 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <h4 className="font-bold text-gray-900 mb-3 text-lg">AI Analysis</h4>
                  <p className="text-gray-700">Advanced machine learning analyzes your case description with precision</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200/50 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <span className="text-2xl">🏷️</span>
                  </div>
                  <h4 className="font-bold text-gray-900 mb-3 text-lg">Case Classification</h4>
                  <p className="text-gray-700">Intelligent categorization: Civil, Criminal, Family, or Corporate law</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200/50 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <span className="text-2xl">⚖️</span>
                  </div>
                  <h4 className="font-bold text-gray-900 mb-3 text-lg">Success Prediction</h4>
                  <p className="text-gray-700">Data-driven estimates of win probability and case duration</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200/50 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-teal-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <span className="text-2xl">👥</span>
                  </div>
                  <h4 className="font-bold text-gray-900 mb-3 text-lg">Expert Matching</h4>
                  <p className="text-gray-700">AI-powered recommendations for the best lawyers in your field</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientCaseForm;