import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import { baseUrl } from './Constant';
import { handleTimeOut } from './helperFunctions';

export const baseQueryWithAuth = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    credentials: 'include',
    prepareHeaders: (headers) => {
      const accessToken = localStorage.getItem('access_token');
      const refreshToken = localStorage.getItem('refresh_token');

      if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
      if (refreshToken) headers.set('refresh-token', refreshToken);

      return headers;
    },
  });
  if (args.body instanceof FormData && args.headers) {
    delete args.headers['Content-Type'];
  }

  let result;
  try {
    result = await baseQuery(args, api, extraOptions);
  } catch (error) {
    console.error('Fetch error:', error);
    return { error: { status: 'FETCH_ERROR', error: error.message } };
  }
  if (
    result.error?.data?.msg === 'Token is not valid' &&
    result.error?.data?.error === 'jwt expired'
  ) {
    const refreshResult = await baseQuery(
      { url: 'refresh_token', method: 'GET' },
      api,
      extraOptions,
    );

    if (refreshResult.data) {
      const newToken = refreshResult.data.accessToken;
      localStorage.setItem('access_token', newToken);
      result = await baseQuery(args, api, extraOptions);
    } else {
      handleTimeOut();
      console.log('No access token available');
    }
  }

  return result;
};
