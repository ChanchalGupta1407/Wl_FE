import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import { getBaseurl } from './Constant';
import { setAccessToken, logout } from '@/store/slices/authSlice';

// creating a function instead of a constant
const createBaseQuery = () => {
  const base = getBaseurl();
  if (!base) {
    console.error("API Base URL not available. Check config file or load order.");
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
        endpoint === 'logout'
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
  const baseQuery = createBaseQuery(); // base URL is fetched dynamically
  if (!baseQuery) {
    return { error: { status: 500, data: 'Base URL unavailable' } };
  }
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
