import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import { useGetEntityProfileQuery } from '@/store/services/entityManagerApi';
import toastService from '@/utils/toastService';
import Loading from '../Loading';

// Entity onboarding step paths that should be accessible during onboarding
const ENTITY_ONBOARDING_PATHS = [
  '/entity-manager/table-management',
  '/entity-manager/amenity',
  '/entity-manager/space',
  '/entity-manager/audit',
  '/entity-manager/operating-hours',
  '/entity-manager/subscriptions',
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
  const { data: userDetailsData, isLoading: isLoadingProfessional } = useGetCurrentUserDetailsQuery(undefined, {
    skip: role !== 'professional',
  });

  const entityId = authUser?.entity_id;
  const { data: entityDataRes, isLoading: isLoadingEntity } = useGetEntityProfileQuery(entityId, {
    skip: role !== 'entity_manager' || !entityId,
  });
  const entityData = entityDataRes?.data || entityDataRes;

  const isProfileIncomplete = () => {
    if (role === 'entity_manager') {
      const currentPath = location.pathname;
      
      // ALWAYS allow access to onboarding step pages (including subscriptions)
      // regardless of isNewUser flag or payment status.
      if (ENTITY_ONBOARDING_PATHS.some((path) => currentPath.startsWith(path))) {
        return false;
      }

      const isPaymentComplete =
        entityData?.onboardingPayment?.status === 'completed' ||
        entityData?.onboardingPayment?.status === 'waived' ||
        !!entityData?.activeSubscription ||
        entityData?.subscriptionStatus === 'active';

      if (authUser?.isNewUser !== true) {
        if (!isPaymentComplete) {
          return true; // Block dashboard access until payment done
        }
        return false;
      }

      // If isNewUser is true, block dashboard if payment is pending
      if (!isPaymentComplete) {
        return true;
      }

      return false;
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
  if ((role === 'professional' && isLoadingProfessional) || (role === 'entity_manager' && isLoadingEntity)) {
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
