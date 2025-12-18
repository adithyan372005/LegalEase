import React from 'react';

const Card = ({ 
  children, 
  className = '',
  hover = false,
  variant = 'default',
  padding = 'p-6',
  ...props 
}) => {
  const baseClasses = 'transition-all duration-300';
  
  const variants = {
    default: 'bg-white rounded-3xl shadow-xl border border-gray-100/50',
    premium: 'bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-white/30',
    luxury: 'bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-2xl border border-gray-100/50',
    floating: 'bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20',
  };
  
  const hoverClasses = hover 
    ? 'hover:-translate-y-2 hover:shadow-3xl cursor-pointer' 
    : 'hover:shadow-2xl hover:-translate-y-1';
  
  const classes = `${baseClasses} ${variants[variant]} ${hoverClasses} ${padding} ${className}`;

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;