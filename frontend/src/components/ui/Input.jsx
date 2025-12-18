import React, { useState } from 'react';

const Input = ({ 
  label,
  error,
  icon,
  className = '',
  floating = false,
  ...props 
}) => {
  const [focused, setFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);

  const handleFocus = () => setFocused(true);
  const handleBlur = (e) => {
    setFocused(false);
    setHasValue(e.target.value.length > 0);
  };

  if (floating && label) {
    return (
      <div className={`relative ${className}`}>
        <input
          className={`
            w-full px-6 py-4 bg-gray-50/80 backdrop-blur-sm border-2 rounded-2xl transition-all duration-300 text-lg
            focus:outline-none focus:ring-4 focus:ring-indigo-200/50 focus:border-indigo-500 focus:bg-white
            placeholder-transparent peer
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-gray-200/50'}
            ${icon ? 'pl-14' : ''}
          `}
          placeholder={label}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {icon && (
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <label
          className={`
            absolute left-4 transition-all duration-300 pointer-events-none
            ${icon ? 'left-12' : 'left-4'}
            ${focused || hasValue || props.value 
              ? '-top-2 text-xs bg-white px-2 text-primary-600' 
              : 'top-1/2 transform -translate-y-1/2 text-gray-400'
            }
          `}
        >
          {label}
        </label>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          className={`
            w-full px-6 py-4 bg-gray-50/80 backdrop-blur-sm border-2 rounded-2xl transition-all duration-300 text-lg
            focus:outline-none focus:ring-4 focus:ring-indigo-200/50 focus:border-indigo-500 focus:bg-white
            placeholder-gray-400
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-gray-200/50'}
            ${icon ? 'pl-14' : ''}
          `}
          {...props}
        />
        {icon && (
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default Input;