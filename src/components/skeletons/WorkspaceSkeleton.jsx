import React from 'react';

const WorkspaceSkeleton = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
      {/* Image Skeleton */}
      <div className="w-full h-[160px] bg-gray-200"></div>

      <div className="p-4 flex flex-col justify-between" style={{ minHeight: '180px' }}>
        <div>
          {/* Tag Skeleton */}
          <div className="flex justify-between items-start mb-2">
            <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
            <div className="flex gap-1">
              <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
              <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
            </div>
          </div>
          
          {/* Title and Rating Skeleton */}
          <div className="h-5 w-3/4 bg-gray-200 rounded mt-3 mb-2"></div>
          
          {/* Location details Skeleton */}
          <div className="flex items-center gap-2 mb-2">
            <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
            <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Price and Action Section Skeleton */}
        <div className="flex justify-between items-end mt-4 pt-4 border-t border-gray-100">
          <div>
            <div className="h-3 w-16 bg-gray-200 rounded mb-1"></div>
            <div className="h-5 w-20 bg-gray-200 rounded"></div>
          </div>
          <div className="h-9 w-24 bg-teal-100 rounded-full border border-teal-200 shadow-sm"></div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceSkeleton;
