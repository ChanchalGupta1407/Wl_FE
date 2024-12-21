import React from "react";

import "react-toastify/dist/ReactToastify.css";

const ExpiredToken = () => {
  return (
    <div className="relative flex items-center justify-center min-h-screen bg-gray-100">
      <div className="sidebar-background p-8 rounded-lg shadow-lg text-center max-w-md">
        <h2 className="text-2xl font-bold text-white mb-4">Token Expired</h2>
        <p className="text-white mb-6">
          Your token has expired or is invalid. Please request a new one to
          continue.
        </p>
      </div>
    </div>
  );
};

export default ExpiredToken;
