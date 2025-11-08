import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import { getBaseurl } from './Constant';
import { setAccessToken, logout } from '@/store/slices/authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: getBaseurl(),
  credentials: 'include',

  prepareHeaders: (headers, { getState, endpoint }) => {
    // Bypass token for login and verifyResetToken endpoints
    if (
      endpoint === 'login' ||
      endpoint === 'verifyResetToken' ||
      endpoint === 'register' ||
      endpoint === 'logout'
    ) {
      return headers;
    }
    // Get the token from the Redux store
    const accessToken = getState().auth?.token;
    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
    return headers;
  },
});

export const baseQueryWithAuth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Try to refresh the token
    const refreshResult = await baseQuery(
      { url: 'refresh_token', method: 'GET' },
      api,
      extraOptions,
    );

    if (refreshResult.data) {
      // Update the new access token in the store
      api.dispatch(setAccessToken(refreshResult.data.token));
      // Retry the original query with the new access token
      result = await baseQuery(args, api, extraOptions);
    } else {
      // Refresh token failed, log out the user
      api.dispatch(logout());
    }
  }
  return result;
};
