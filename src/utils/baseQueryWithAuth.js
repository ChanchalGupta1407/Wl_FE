import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import { baseUrl } from './Constant';

export const baseQueryWithAuth = fetchBaseQuery({
  baseUrl: baseUrl,
  credentials: 'include',

  prepareHeaders: (headers, { getState, endpoint }) => {
    // Bypass token for login and verifyResetToken endpoints
    if (endpoint === 'loginUser' || endpoint === 'verifyResetToken') {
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
