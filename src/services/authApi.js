import { api } from '@/services/api';
import { baseUrl } from '@/utils/Constant';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    verifyAndSignIn: builder.mutation({
      query: (body) => ({
        url: `${baseUrl}/verify_user_and_login`,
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
      query: () => ({
        url: 'logout',
        method: 'POST',
      }),
    }),
    verifyEmail: builder.mutation({
      query: (token) => ({
        url: `verify_email/${token}`,
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useVerifyAndSignInMutation,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useVerifyEmailMutation,
} = authApi;
