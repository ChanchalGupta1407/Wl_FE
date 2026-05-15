import React, { useState, useEffect, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import UserTour from '../components/common/UserTour';
import MobileNav from '../components/MobileNav';

const AdminPortalLayout = () => {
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
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className={`flex-1 overflow-y-auto ${isMobile ? 'pt-16 pb-24 md:pb-28' : ''}`}>
          <div>
            <Outlet context={{ open: !collapsed }} />
          </div>
        </div>
      </div>
      {/* MobileNav: visible only on mobile (< lg) */}
      <MobileNav />
    </div>
  );
};

export default AdminPortalLayout;
