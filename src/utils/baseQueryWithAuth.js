import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import { getBaseurl } from './Constant';
import { setAccessToken, logout } from '@/store/slices/authSlice';
import { openGatingModal } from '@/store/slices/uiSlice';

// creating a function instead of a constant
const createBaseQuery = () => {
  const base = getBaseurl();
  if (!base) {
    console.error('API Base URL not available. Check config file or load order.');
    return null;
  }
  return fetchBaseQuery({
    baseUrl: base,
    credentials: 'include',
    prepareHeaders: (headers, { getState, endpoint }) => {
      if (
        endpoint === 'login' ||
        endpoint === 'verifyResetToken' ||
        endpoint === 'register' ||
        endpoint === 'forgetPassword' ||
        endpoint === 'reset-password' ||
        endpoint === 'resetPassword' ||
        endpoint === 'googleLogin' ||
        endpoint === 'sendEmailOtp' ||
        endpoint === 'verifyEmailOtpLogin' ||
        endpoint === 'magicLogin'
      ) {
        return headers;
      }

      const accessToken = getState().auth?.token;
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`);
      }

      return headers;
    },
  });
};

export const baseQueryWithAuth = async (args, api, extraOptions) => {
  const baseQuery = createBaseQuery();
  if (!baseQuery) {
    return { error: { status: 500, data: 'Base URL unavailable' } };
  }

  let result = await baseQuery(args, api, extraOptions);

  // Handle 401 errors (except for logout - if logout fails, still proceed)
  if (result.error && result.error.status === 401) {
    // Check if this is a logout request - don't try to refresh on logout
    const isLogoutRequest = args.url === 'logout' || args.url?.includes('logout');

    // Check if this is an auth request (login, register, verify, etc.) - these expect 401 for invalid credentials
    const isAuthRequest = [
      'login',
      'register',
      'google-login',
      'send-email-otp',
      'verify-email-otp-login',
      'verify-email',
      'forgot-password',
      'reset-password',
      'verify_user_and_login',
      'change_password',
      'set_password',
    ].some((authEndpoint) => args.url === authEndpoint || args.url?.includes(authEndpoint));

    if (isLogoutRequest || isAuthRequest) {
      // For logout and auth endpoints, a 401 is expected behavior
      // Return the error so the calling component can display the appropriate message
      return result;
    }

    // For other requests, try to refresh the token
    const refreshToken = api.getState().auth?.refreshToken;

    // Determine if the current page is an auth page or protected page
    const pathname = window.location.pathname;
    const isAuthPage = ['/signin', '/register', '/forgot-password', '/reset-password', '/otp-login'].some(path => pathname.startsWith(path));
    const protectedPrefixes = ['/admin', '/employee', '/entity-manager', '/referral-partner', '/org', '/booking'];
    const isProtectedRoute = protectedPrefixes.some(prefix => pathname.startsWith(prefix));
    
    // Background GET requests on public pages shouldn't interrupt the user with a modal
    const isBackgroundGet = args.method === 'GET' || args.method === undefined;
    const shouldShowModal = !isAuthPage && (isProtectedRoute || !isBackgroundGet);

    const performForcedLogout = async (wasAuthenticated, message) => {
      try {
        const { getFCMToken } = await import('./fcmBridge');
        const fcmToken = await getFCMToken();
        if (fcmToken) {
          // Notify backend to remove FCM token globally
          await baseQuery({
            url: 'logout',
            method: 'POST',
            body: { fcmToken }
          }, api, extraOptions);
        }
      } catch (err) {
        console.error('Failed to notify backend of forced logout:', err);
      }

      api.dispatch(logout());
      
      if (shouldShowModal && wasAuthenticated) {
        api.dispatch(openGatingModal({
          gatingType: 'auth',
          message,
        }));
      }
    };

    if (!refreshToken) {
      // Capture authentication status before dispatching logout (which synchronously clears it)
      const wasAuthenticated = api.getState().auth?.isAuthenticated;
      // No refresh token available, logout directly
      await performForcedLogout(wasAuthenticated, 'Please login to access this feature.');
      return result;
    }

    const refreshResult = await baseQuery(
      {
        url: 'refresh_token',
        method: 'GET',
        headers: {
          'refresh-token': refreshToken,
        },
      },
      api,
      extraOptions,
    );

    if (refreshResult.data) {
      // Update the new access token in the store
      api.dispatch(setAccessToken(refreshResult.data.token));
      // Retry the original query with the new access token
      result = await baseQuery(args, api, extraOptions);
    } else if (refreshResult.error && (refreshResult.error.status === 401 || refreshResult.error.status === 403 || refreshResult.error.status === 404)) {
      // Capture authentication status before dispatching logout (which synchronously clears it)
      const wasAuthenticated = api.getState().auth?.isAuthenticated;
      // Refresh token failed explicitly, log out the user
      await performForcedLogout(wasAuthenticated, 'Your session has expired. Please login again to continue.');
    } else {
      // Server is likely down or a network error occurred. Do NOT log the user out.
      // We just pass the original result (or the refresh error) along so the app can handle it gracefully.
      console.warn('Refresh token request failed due to a network or server error. Preserving session.');
    }
  }

  // Handle 403 Gating errors
  if (result.error && result.error.status === 403 && result.error.data?.neededTier) {
    api.dispatch(openGatingModal({
      neededTier: result.error.data.neededTier,
      currentTier: result.error.data.currentTier,
      message: result.error.data.message,
      venueId: result.error.data.venueId || args.params?.venueId || args.url?.split('/').find(p => p.length === 24), // Attempt to extract venueId
    }));
  }

  return result;
};

