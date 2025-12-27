import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = useSelector((state) => state.auth.token);

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  // if (allowedRoles && !allowedRoles.includes(user?.role)) {
  //   return <Navigate to="/unauthorized" replace />;
  // }

  return <Outlet />;
};
export default ProtectedRoute;
