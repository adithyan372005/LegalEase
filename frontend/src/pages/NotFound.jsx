import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full text-center animate-fade-in">
        <div className="bg-white rounded-2xl shadow-xl p-12 border border-gray-100">
          {/* Animated 404 */}
          <div className="mb-8">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center animate-bounce-subtle">
              <span className="text-white font-bold text-3xl">🔍</span>
            </div>
            <h1 className="text-8xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-4">
              404
            </h1>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Page Not Found</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Oops! The page you're looking for seems to have wandered off. Let's get you back on track.
            </p>
          </div>

          {/* Action buttons */}
          <div className="space-y-4">
            <Link
              to="/"
              className="btn-primary w-full"
            >
              <span className="mr-2">🏠</span>
              Go Back Home
            </Link>
            
            <button
              onClick={() => window.history.back()}
              className="btn-secondary w-full"
            >
              <span className="mr-2">↩️</span>
              Go Back
            </button>
          </div>

          {/* Helpful links */}
          <div className="mt-8 pt-8 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-4">Need help? Try these:</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <Link to="/login" className="text-primary-600 hover:text-primary-500 hover:underline">
                Sign In
              </Link>
              <Link to="/signup" className="text-primary-600 hover:text-primary-500 hover:underline">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;