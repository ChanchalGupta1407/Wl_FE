import React from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MdDashboard } from 'react-icons/md';
import Button from './common/Button';
import WLLogo from '../assets/WL_Logo.webp';

/**
 * WorkspaceLayout - Lightweight layout wrapper for /workspace pages.
 * Provides a simple top navigation bar without the full sidebar.
 * Shows login/signup for unauthenticated users, and a dashboard link for authenticated users.
 */
const WorkspaceLayout = () => {
  const user = useSelector((store) => store.auth.user);
  const navigate = useNavigate();

  // Determine dashboard path based on user role
  const getDashboardPath = () => {
    if (!user?.role) return '/';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'entity_manager':
        return '/entity-manager';
      case 'referral_partner':
        return '/referral-partner/dashboard';
      case 'organisation':
        return '/org/dashboard';
      case 'professional':
        return '/booking/dashboard';
      case 'employee':
        return '/employee/dashboard';
      default:
        return '/';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Lightweight Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Left: Logo / Brand and Links */}
            <div className="flex items-center gap-6">
              <Link
                to="/"
                className="flex items-center gap-2 transition-transform hover:scale-105"
              >
                <img 
                  src={WLLogo} 
                  alt="WL" 
                  className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
                />
                <span className="text-lg sm:text-xl font-bold tracking-tight text-teal-700">WorkLeisure</span>
              </Link>
              <div className="hidden md:flex items-center gap-6 ml-2">
                <NavLink 
                  to="/workspace" 
                  className={({ isActive }) => 
                    `text-sm font-medium transition-colors ${isActive ? 'text-teal-700' : 'text-slate-600 hover:text-teal-700'}`
                  }
                >
                  Workspaces
                </NavLink>
                <NavLink 
                  to="/events" 
                  className={({ isActive }) => 
                    `text-sm font-medium transition-colors ${isActive ? 'text-teal-700' : 'text-slate-600 hover:text-teal-700'}`
                  }
                >
                  Events
                </NavLink>
              </div>
            </div>

            {/* Right: Auth-based navigation */}
            <div className="flex items-center gap-2 sm:gap-2">
              {user ? (
                <>
                  <Button
                    className="text-xs sm:text-sm px-3 text-white py-1.5 bg-[#0d9488] flex items-center gap-1.5"
                    onClick={() => navigate(getDashboardPath())}
                  >
                    <MdDashboard size={16} />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Button>
                  <div className="hidden sm:flex gap-2">
                    <Button
                      className="text-xs sm:text-sm px-3 text-white py-1.5 bg-[#0d9488] flex items-center gap-1.5"
                      onClick={() => navigate('/booking/my-bookings')}
                    >
                      <span>My Bookings</span>
                    </Button>
                    <Button
                      className="text-xs sm:text-sm px-3 text-white py-1.5 bg-[#0d9488] flex items-center gap-1.5"
                      onClick={() => navigate('/booking/my-events')}
                    >
                      <span>My Events</span>
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Button
                    className="text-xs sm:text-sm px-3 sm:px-4 py-1.5 border border-[var(--color-primary)] text-[var(--color-primary)] bg-transparent hover:bg-teal-50"
                    onClick={() => navigate('/signin')}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="text-xs sm:text-sm px-3 !text-white sm:px-4 py-1.5 bg-[#0d9488]"
                    onClick={() => navigate('/register')}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default WorkspaceLayout;
