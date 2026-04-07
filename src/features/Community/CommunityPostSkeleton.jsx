import React from 'react';

const CommunityPostSkeleton = () => {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 animate-pulse mb-8">
      {/* Header Skeleton */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 shrink-0" />
          <div className="space-y-2">
            <div className="h-4 w-32 bg-slate-100 rounded-lg" />
            <div className="flex gap-2">
              <div className="h-3 w-20 bg-slate-100 rounded-md" />
              <div className="h-3 w-16 bg-slate-100 rounded-md" />
            </div>
          </div>
        </div>
        <div className="h-3 w-12 bg-slate-100 rounded-md" />
      </div>

      {/* Content Skeleton */}
      <div className="space-y-3 mb-8">
        <div className="h-3 w-full bg-slate-100 rounded-md" />
        <div className="h-3 w-11/12 bg-slate-100 rounded-md" />
        <div className="h-3 w-4/5 bg-slate-100 rounded-md" />
      </div>

      {/* Actions Skeleton */}
      <div className="flex gap-6 mt-8">
        <div className="h-8 w-16 bg-slate-100 rounded-xl" />
        <div className="h-8 w-24 bg-slate-100 rounded-xl" />
      </div>
    </div>
  );
};

export default CommunityPostSkeleton;
