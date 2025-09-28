import React from 'react';

const Badge = ({ className = '', variant = 'default', children, ...props }) => {
  const variants = {
    default: 'bg-gray-100 hover:bg-gray-200 text-gray-800',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    destructive: 'bg-red-100 hover:bg-red-200 text-red-800',
    outline: 'text-gray-800 border border-gray-300',
    success: 'bg-green-100 text-green-800 hover:bg-green-200',
    warning: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
    info: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
    teal: 'bg-teal-100 text-teal-800 hover:bg-teal-200',
  };

  const variantClass = variants[variant] || variants.default;

  return (
    <div
      className={`
        inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold transition-colors 
        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
        ${variantClass}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export { Badge };
