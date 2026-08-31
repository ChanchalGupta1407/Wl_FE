import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { openGatingModal } from '@/store/slices/uiSlice';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const location = useLocation();

  // Track whether the user was previously authenticated in this component's lifetime.
  // This distinguishes between a fresh unauthenticated visit (show modal)
  // and a logout transition (token just went from valid → null — skip modal).
  const wasAuthenticated = useRef(!!token);

  useEffect(() => {
    if (token) {
      // User is authenticated — update the ref
      wasAuthenticated.current = true;
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      // Only show the gating modal if the user was NEVER authenticated
      // during this component's lifetime (i.e., a fresh unauthenticated visit).
      // If wasAuthenticated is true, this is a logout transition — skip the modal
      // since the logout cleanup in uiSlice/authApi already handles navigation.
      const isAuthPage = ['/signin', '/register', '/forgot-password', '/reset-password', '/otp-login'].some(path => location.pathname.startsWith(path));
      
      if (!isAuthPage && !wasAuthenticated.current) {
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

  // Check role-based access if allowedRoles are provided
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = user?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      // User doesn't have the required role
      return (
        <div className="flex items-center justify-center h-screen bg-slate-50">
          <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-100 max-w-md">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-2xl">🔒</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Access Denied</h2>
            <p className="text-slate-500 text-sm mb-6">
              You do not have permission to view this page. This area is restricted to {allowedRoles.join(' or ')} accounts.
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center justify-center px-6 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors"
            >
              Go Back Home
            </Link>
          </div>
        </div>
      );
    }
  }


  return <Outlet />;
};

export default ProtectedRoute;

