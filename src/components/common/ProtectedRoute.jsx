import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Outlet, useLocation } from 'react-router-dom';
import { openGatingModal } from '@/store/slices/uiSlice';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    if (!token) {
      // Don't trigger the modal if we are already on an auth page or in the process of redirecting
      const isAuthPage = ['/signin', '/register', '/forgot-password', '/reset-password', '/otp-login'].some(path => location.pathname.startsWith(path));
      
      if (!isAuthPage) {
        dispatch(openGatingModal({
          gatingType: 'auth',
          message: 'You need to be logged in to access this premium feature.',
        }));
      }
    }
  }, [token, dispatch, location.pathname]);

  if (!token) {
    // Return null or a placeholder so we don't redirect, the modal will handle the options
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center animate-pulse">
          <div className="w-12 h-12 bg-slate-200 rounded-full mx-auto mb-4"></div>
          <div className="h-4 bg-slate-200 w-32 rounded mx-auto"></div>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
