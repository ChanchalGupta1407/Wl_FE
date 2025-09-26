import { api } from '@/store/services/api';

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentUserDetails: builder.query({
      query: () => 'user/profile',
      providesTags: ['User'],
    }),
    updateCurrentUserDetails: builder.mutation({
      query: (data) => ({
        url: 'user',
        method: 'PUT',
        body: data,
      }),
    }),
    forgetPassword: builder.mutation({
      query: (email) => ({
        url: 'forget_password',
        method: 'POST',
        body: { email },
      }),
      invalidatesTags: ['User'],
    }),
    updateCurrentUserPassword: builder.mutation({
      query: (newPassword) => ({
        url: 'user',
        method: 'PUT',
        body: { password: newPassword },
      }),
      invalidatesTags: ['User'],
    }),
    updatePasswordOfUser: builder.mutation({
      query: ({ newPassword, userId, token }) => ({
        url: 'user',
        method: 'PUT',
        body: { password: newPassword, userId },
        headers: {
          Authorization: `Bearer ${token}`, // Correct
        },
      }),
    }),
  }),
});

export const {
  useGetCurrentUserDetailsQuery,
  useUpdateCurrentUserDetailsMutation,
  useForgetPasswordMutation,
  useUpdateCurrentUserPasswordMutation,
  useUpdatePasswordOfUserMutation,
} = userApi;
