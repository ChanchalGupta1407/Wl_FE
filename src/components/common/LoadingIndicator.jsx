import React from 'react';
import Loader from './Loader';

const LoadingIndicator = () => {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader size="medium" variant="branded" />
    </div>
  );
};

export default LoadingIndicator;
