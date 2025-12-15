import React from 'react';

const Card = ({ 
  children, 
  className = '',
  hover = false,
  padding = 'p-6',
  ...props 
}) => {
  const baseClasses = 'bg-white rounded-xl shadow-md border border-gray-100 transition-all duration-300';
  const hoverClasses = hover ? 'hover:-translate-y-1 hover:shadow-xl cursor-pointer' : 'hover:shadow-lg';
  
  const classes = `${baseClasses} ${hoverClasses} ${padding} ${className}`;

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;