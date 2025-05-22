import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { baseUrl } from '../../utils/Constant';

export const otpSignInApi = createApi({
  reducerPath: 'otpSignInApi',
  baseQuery: fetchBaseQuery({ baseUrl: baseUrl }),
  endpoints: (builder) => ({
    verifyAndSignIn: builder.mutation({
      query: (body) => ({
        url: '/verify_user_and_login',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useVerifyAndSignInMutation } = otpSignInApi;