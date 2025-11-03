import { api } from '@/store/services/api';

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentUserDetails: builder.query({
      query: () => 'user/profile',
      providesTags: ['User'],
    }),
    getUserById: builder.query({
      query: (userId) => `user/${userId}`,
      providesTags: (result, error, id) => [
        {
          type: 'User',
          id,
        },
      ],
    }),
    updateUserDetails: builder.mutation({
      query: ({ userId, ...data }) => ({
        url: userId ? `user/${userId}` : 'user/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { userId }) => [
        {
          type: 'User',
          id: userId,
        },
      ],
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
    searchUsers: builder.query({
      query: (searchTerm) => `/users/search?q=${searchTerm}`,
    }),
    changePassword: builder.mutation({
      query: (payload) => {
        const { oldPassword, newPassword, confirmPassword, ...rest } = payload || {};
        return {
          url: 'change_password',
          method: 'POST',
          body: {
            oldPassword,
            newPassword,
            confirmPassword,
            ...rest,
          },
        };
      },
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetCurrentUserDetailsQuery,
  useGetUserByIdQuery,
  useUpdateUserDetailsMutation,
  useForgetPasswordMutation,
  useUpdateCurrentUserPasswordMutation,
  useUpdatePasswordOfUserMutation,
  useSearchUsersQuery,
  useChangePasswordMutation,
} = userApi;
