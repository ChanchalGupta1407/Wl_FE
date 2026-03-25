import React from 'react';

const WorkspaceDetailSkeleton = () => {
  return (
    <div className="animate-pulse">
      {/* Top Header / Back Button Area */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="w-24 h-10 bg-gray-200 rounded-lg"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-2 space-y-6">
        {/* Hero Image Section */}
        <div className="w-full h-96 rounded-[20px] bg-gray-200 relative">
          {/* Hero Overlay Details */}
          <div className="absolute mb-40 w-72 md:w-96 px-3 md:px-7 py-5 rounded-tr-3xl rounded-bl-2xl bg-white/50 rounded-br-2xl -bottom-[160px] xl:-bottom-[160px]">
            <div className="h-8 w-3/4 bg-gray-300 rounded mb-3"></div>
            <div className="h-5 w-1/2 bg-gray-300 rounded"></div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
          {/* Main Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs List */}
            <div className="flex gap-4 border-b border-gray-200 pb-2">
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-32 bg-gray-200 rounded hidden sm:block"></div>
              <div className="h-8 w-28 bg-gray-200 rounded hidden sm:block"></div>
            </div>

            {/* Main Content Card placeholder */}
            <div className="bg-white border text-card-foreground shadow-sm rounded-xl p-6 mt-6">
              <div className="h-6 w-40 bg-gray-200 rounded mb-6"></div>
              <div className="space-y-4">
                <div className="h-4 w-full bg-gray-200 rounded"></div>
                <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
                <div className="h-4 w-4/6 bg-gray-200 rounded"></div>
              </div>
              
              <div className="flex gap-4 mt-8">
                <div className="h-10 w-32 bg-gray-200 rounded-full"></div>
                <div className="h-10 w-32 bg-gray-200 rounded-full"></div>
              </div>
            </div>
          </div>

          {/* Right Sticky Sidebar */}
          <div className="space-y-6">
            {/* Booking Card */}
            <div className="bg-white border text-card-foreground shadow-sm rounded-xl p-6 mt-16 lg:mt-0">
              <div className="h-6 w-32 bg-gray-200 rounded mb-6"></div>
              <div className="h-8 w-24 bg-teal-100 rounded mb-8"></div>
              
              <div className="p-4 bg-gray-50 rounded-lg mb-6">
                <div className="flex justify-between items-center">
                  <div className="h-4 w-24 bg-gray-200 rounded"></div>
                  <div className="h-4 w-12 bg-gray-200 rounded"></div>
                </div>
              </div>
              
              <div className="h-12 w-full bg-teal-100 rounded-lg"></div>
            </div>

            {/* Host Card */}
            <div className="bg-white border border-teal-200 shadow-sm rounded-xl p-6">
              <div className="h-6 w-32 bg-gray-200 rounded mb-6"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-full bg-gray-200 shrink-0"></div>
                <div className="h-4 w-full bg-gray-200 rounded"></div>
              </div>
              <div className="h-12 w-full bg-teal-100 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceDetailSkeleton;
