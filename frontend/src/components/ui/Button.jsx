import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  className = '',
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-2xl transition-all duration-300 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';
  
  const variants = {
    primary: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-2xl hover:shadow-3xl hover:from-indigo-700 hover:to-purple-700 hover:-translate-y-1 focus:ring-indigo-200',
    secondary: 'bg-white/90 backdrop-blur-sm text-indigo-600 border border-indigo-200/50 shadow-xl hover:shadow-2xl hover:bg-indigo-50 hover:-translate-y-1 focus:ring-indigo-200',
    ghost: 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-900 focus:ring-gray-200 backdrop-blur-sm',
    danger: 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-2xl hover:shadow-3xl hover:from-red-600 hover:to-pink-600 hover:-translate-y-1 focus:ring-red-200',
    success: 'bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-2xl hover:shadow-3xl hover:from-green-600 hover:to-teal-600 hover:-translate-y-1 focus:ring-green-200',
    luxury: 'bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white shadow-2xl hover:shadow-3xl hover:-translate-y-2 focus:ring-indigo-200',
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;

  return (
    <button 
      className={classes} 
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {icon && !loading && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;