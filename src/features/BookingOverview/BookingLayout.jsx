import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import DashboardHeader from '../../components/DashboardHeader'; // Import DashboardHeader

const BookingLayout = () => {
  const [open, setOpen] = useState(true);
  const location = useLocation();

  // Function to determine the title based on the current path
  const getTitle = () => {
    switch (location.pathname) {
      case '/booking/dashboard':
        return 'Dashboard';
      case '/booking/my-bookings':
        return 'My Bookings';
      case '/booking/profile':
        return 'My Profile';
      case '/booking/credits':
        return 'My Credits';
      case '/booking/subscription':
        return 'My Subscription';
      default:
        return 'Booking';
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-y-hidden">
      <Sidebar open={open} setOpen={setOpen} />
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader title={getTitle()} /> {/* Render DashboardHeader with dynamic title */}
        <div className="flex-1 overflow-y-auto">
          <div>
            <Outlet context={{ open }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingLayout;
