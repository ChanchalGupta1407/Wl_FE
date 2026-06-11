import { api } from '@/store/services/api';
import { resetState as resetCurrentUserData, logout } from '@/store/slices/authSlice';
import { closeGatingModal } from '@/store/slices/uiSlice';
import { PURGE } from 'redux-persist';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    sendEmailOtp: builder.mutation({
      query: (body) => ({
        url: '/send-email-otp',
        method: 'POST',
        body,
      }),
    }),
    verifyEmailOtpLogin: builder.mutation({
      query: (body) => ({
        url: '/verify-email-otp-login',
        method: 'POST',
        body,
      }),
    }),
    verifyAndSignIn: builder.mutation({
      query: (body) => ({
        url: '/verify_user_and_login',
        method: 'POST',
        body,
      }),
    }),
    requestEventMagicLink: builder.mutation({
      query: (body) => ({
        url: '/event-magic-link',
        method: 'POST',
        body,
      }),
    }),
    verifyEventMagicLink: builder.mutation({
      query: (body) => ({
        url: '/verify-magic-link',
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: 'login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: (registrationData) => ({
        url: 'register',
        method: 'POST',
        body: registrationData,
      }),
    }),
    logout: builder.mutation({
      query: (body) => ({
        url: 'logout',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          // WAIT for the API call to complete successfully
          await queryFulfilled;

          // Only AFTER success, clear everything
          performLogoutCleanup(dispatch);
        } catch (error) {
          console.error('Logout API failed:', error);

          // Even if API fails (401 or other), still clear local state
          // User clicked logout, so respect their intent
          performLogoutCleanup(dispatch);
        }
      },
    }),
    verifyEmail: builder.mutation({
      query: (token) => ({
        url: `verify-email/${token}`,
        method: 'GET',
      }),
    }),
    googleLogin: builder.mutation({
      query: (body) => ({
        url: 'google-login',
        method: 'POST',
        body,
      }),
    }),
    magicLogin: builder.mutation({
      query: (body) => ({
        url: 'magic-login',
        method: 'POST',
        body,
      }),
    }),
  }),
});

// Helper function to perform all cleanup operations
function performLogoutCleanup(dispatch) {
  try {
    // 0. Close any open gating modal FIRST — prevents flash during cleanup
    dispatch(closeGatingModal());

    // 1. Reset auth slices
    dispatch(resetCurrentUserData());
    dispatch(logout());

    // 2. Clear ONLY auth-related localStorage keys
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth');
    localStorage.removeItem('User_Data');

    // 3. Dispatch PURGE to clear redux-persist
    dispatch({ type: PURGE, key: 'root', result: () => null });

    // 4. Reset the main API state (this resets all injected endpoints)
    dispatch(api.util.resetApiState());
  } catch (error) {
    console.error('Error during logout cleanup:', error);
    // Even if cleanup fails, ensure localStorage is cleared of auth keys
    try {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('auth');
      localStorage.removeItem('User_Data');
    } catch (e) {
      console.error('Failed to clear auth keys from localStorage:', e);
    }
  }
}

export const {
  useSendEmailOtpMutation,
  useVerifyEmailOtpLoginMutation,
  useVerifyAndSignInMutation,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useVerifyEmailMutation,
  useGoogleLoginMutation,
  useRequestEventMagicLinkMutation,
  useVerifyEventMagicLinkMutation,
  useMagicLoginMutation,
} = authApi;
