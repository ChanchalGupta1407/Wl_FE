import React from 'react';
import Logo from '../../../public/latestLogo.webp';

const Loader = ({ variant = 'branded', size = 'medium', className = '' }) => {
  const isBranded = variant === 'branded';
  
  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-16 h-16',
    large: 'w-24 h-24',
    xl: 'w-32 h-32',
  };

  const containerSize = sizeClasses[size] || sizeClasses.medium;

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className={`relative ${containerSize}`}>
        {/* Outer orbital ring */}
        <div className="absolute inset-0 rounded-full border-2 border-teal-500/10 border-t-teal-500 animate-[spin_1.5s_linear_infinite]"></div>
        
        {/* Inner orbital ring (reverse) */}
        <div className="absolute inset-2 rounded-full border border-teal-500/5 border-b-teal-400 animate-[spin_2s_linear_infinite_reverse]"></div>

        {/* Branded Content */}
        {isBranded ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <img 
              src={Logo} 
              alt="WL" 
              className="w-full h-full object-contain animate-pulse"
              style={{ animationDuration: '2s' }}
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 bg-teal-500 rounded-full animate-ping"></div>
          </div>
        )}
      </div>

      {isBranded && (
        <div className="flex flex-col items-center">
          <span className="text-teal-600 font-outfit font-semibold tracking-widest text-sm uppercase animate-pulse">
            WorkLeisure
          </span>
          <div className="h-0.5 w-12 bg-gradient-to-r from-teal-500/0 via-teal-500 to-teal-500/0 mt-1"></div>
        </div>
      )}
    </div>
  );
};

export default Loader;
