import React from 'react';

const BookingSkeleton = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 flex flex-col gap-4 animate-pulse">
      {/* Header Area */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
          <div>
            <div className="w-32 h-5 bg-gray-200 rounded mb-2"></div>
            <div className="w-24 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
        <div className="w-20 h-6 bg-gray-200 rounded-full"></div>
      </div>

      {/* Details Row */}
      <div className="grid grid-cols-2 gap-4 my-2">
        <div>
          <div className="w-16 h-3 bg-gray-100 rounded mb-1"></div>
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
        </div>
        <div>
          <div className="w-16 h-3 bg-gray-100 rounded mb-1"></div>
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px w-full bg-gray-100"></div>

      {/* Footer Area */}
      <div className="flex justify-between items-center pt-1">
        <div className="w-20 h-5 bg-gray-200 rounded"></div>
        <div className="flex gap-2">
          <div className="w-20 h-8 bg-gray-200 rounded-lg"></div>
          <div className="w-24 h-8 bg-teal-100 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
};

export default BookingSkeleton;
