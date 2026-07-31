import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import toastService from '@/utils/toastService';
import Loading from '../Loading';

// Entity onboarding step paths that should be accessible during onboarding
const ENTITY_ONBOARDING_PATHS = [
  '/entity-manager/table-management',
  '/entity-manager/amenity',
  '/entity-manager/space',
  '/entity-manager/audit',
  '/entity-manager/operating-hours',
];

/**
 * ProfileCompletionGuard
 *
 * Wraps route children and redirects users to their profile page
 * if their profile is not complete. Profile routes should be placed
 * OUTSIDE this guard so users can always access them.
 *
 * Props:
 *   - role: 'entity_manager' | 'professional'
 *   - profilePath: path to redirect to (e.g. '/entity-manager/profile')
 */
const ProfileCompletionGuard = ({ role, profilePath }) => {
  const authUser = useSelector((state) => state.auth.user);
  const location = useLocation();
  const redirectTarget = `${location.pathname}${location.search}${location.hash}`;

  // For professionals, we need the full user details from the API
  const { data: userDetailsData, isLoading } = useGetCurrentUserDetailsQuery(undefined, {
    skip: role !== 'professional',
  });

  const isProfileIncomplete = () => {
    if (role === 'entity_manager') {
      // Entity managers use the isNewUser flag from the auth store
      if (authUser?.isNewUser !== true) return false;

      // Allow access to onboarding step pages even when isNewUser is true
      // (Profile → Tables → Amenities → Spaces is the onboarding flow)
      const currentPath = location.pathname;
      if (ENTITY_ONBOARDING_PATHS.some((path) => currentPath.startsWith(path))) {
        return false;
      }

      return true;
    }

    if (role === 'professional') {
      // Professionals need name, email, contact_no, and either linkedin or instagram
      const user = userDetailsData?.data?.user;
      if (!user) return true; // Still loading or no data
      // Address requirement removed to simplify onboarding
      return !user.name || !user.email || !user.contact_no || (!user.linkedin && !user.instagram);
    }

    return false;
  };

  // Show loading while fetching professional profile data
  if (role === 'professional' && isLoading) {
    return <Loading />;
  }

  if (isProfileIncomplete()) {
    // Use fixed toastId to prevent duplicate toasts on re-mounts
    if (!toastService.isActive('profile-incomplete')) {
      toastService.info('Please complete your profile to continue.', {
        toastId: 'profile-incomplete',
        autoClose: 5000,
      });
    }

    return <Navigate to={profilePath} state={{ from: redirectTarget }} replace />;
  }

  return <Outlet />;
};

export default ProfileCompletionGuard;
