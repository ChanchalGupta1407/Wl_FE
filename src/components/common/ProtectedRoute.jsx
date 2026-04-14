import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = useSelector((state) => state.auth.token);
  const location = useLocation();

  if (!token) {
    const redirectTarget = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/signin?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  // if (allowedRoles && !allowedRoles.includes(user?.role)) {
  //   return <Navigate to="/unauthorized" replace />;
  // }

  return <Outlet />;
};
export default ProtectedRoute;
