import React from 'react';
import Card from './Card';

const StatCard = ({ 
  title, 
  value, 
  icon, 
  trend,
  trendDirection = 'up',
  subtitle,
  color = 'primary',
  className = '',
  ...props 
}) => {
  const colors = {
    primary: 'text-primary-600',
    secondary: 'text-secondary-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    danger: 'text-red-600',
    purple: 'text-purple-600',
  };

  const iconColors = {
    primary: 'bg-primary-100 text-primary-600',
    secondary: 'bg-secondary-100 text-secondary-600',
    success: 'bg-green-100 text-green-600',
    warning: 'bg-yellow-100 text-yellow-600',
    danger: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <Card className={`text-center ${className}`} hover {...props}>
      {icon && (
        <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-2xl ${iconColors[color]}`}>
          {icon}
        </div>
      )}
      
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
          {title}
        </h3>
        <p className={`text-3xl font-bold ${colors[color]}`}>
          {value}
        </p>
        {subtitle && (
          <p className="text-sm text-gray-400">
            {subtitle}
          </p>
        )}
        {trend && (
          <div className={`flex items-center justify-center text-sm ${
            trendDirection === 'up' ? 'text-green-600' : 'text-red-600'
          }`}>
            <span className="mr-1">
              {trendDirection === 'up' ? '↗' : '↘'}
            </span>
            {trend}
          </div>
        )}
      </div>
    </Card>
  );
};

export default StatCard;