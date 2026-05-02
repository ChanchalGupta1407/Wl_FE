import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar';
import Loading from '../Loading';
import MobileNav from '../MobileNav';
import UserTour from './UserTour';

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 768);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);

  const handleResize = useCallback(() => {
    setCollapsed(window.innerWidth < 768);
    setIsMobile(window.innerWidth < 1024);
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [handleResize]);

  return (
    <div className="flex h-screen bg-gray-100 overflow-y-hidden">
      <UserTour />
      {/* Sidebar: hidden on mobile (< lg), visible on desktop */}
      <div className="hidden lg:block">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Add padding-top for fixed header on mobile, padding-bottom for MobileNav */}
        <div className={`flex-1 overflow-y-auto ${isMobile ? 'pt-16 pb-24 md:pb-28' : ''}`}>
          <Suspense fallback={<Loading />}>
            <Outlet context={{ open: !collapsed }} />
          </Suspense>
        </div>
      </div>
      {/* MobileNav: visible only on mobile (< lg) */}
      <MobileNav />
    </div>
  );
};

export default AppLayout;
