import React from 'react';

const UserCardSkeleton = () => {
  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-slate-100 bg-white overflow-hidden w-full">
      <div className="flex items-start gap-5">
        {/* Profile Image Skeleton */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-200 animate-pulse flex-shrink-0" />

        {/* User Info Skeleton */}
        <div className="flex-1 min-w-0 pt-1">
          {/* Name Skeleton */}
          <div className="h-5 bg-slate-200 rounded w-3/4 mb-2.5 animate-pulse" />
          
          {/* Role Skeleton */}
          <div className="h-3.5 bg-slate-200 rounded w-1/2 mb-2 animate-pulse" />
          
          {/* Company Skeleton */}
          <div className="h-3 bg-slate-100 rounded w-1/3 animate-pulse" />
        </div>
      </div>

      {/* Bottom Actions Skeleton */}
      <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 pt-4 border-t border-slate-100/80">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse" />
          <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse" />
        </div>
        <div className="h-10 sm:h-11 bg-slate-200 rounded-xl flex-1 animate-pulse" />
      </div>
    </div>
  );
};

export default UserCardSkeleton;
