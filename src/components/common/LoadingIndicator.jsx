import React from 'react';

const LoadingIndicator = () => {
  return (
    <div className="flex items-center justify-center py-12">
      <img
        className="w-48 h-48 object-contain"
        src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/loadinglogo.gif"
        alt="Loading..."
      />
    </div>
  );
};

export default LoadingIndicator;
