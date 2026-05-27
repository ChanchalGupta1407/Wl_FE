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
      invalidatesTags: (result, error, { userId } = {}) =>
        userId
          ? [
              'User',
              {
                type: 'User',
                id: userId,
              },
            ]
          : ['User'],
    }),
    forgetPassword: builder.mutation({
      query: (body) => ({
        url: 'forget_password',
        method: 'POST',
        body,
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
        url: 'reset-password',
        method: 'POST',
        body: { newPassword, token },
      }),
      invalidatesTags: ['User'],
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
    setPassword: builder.mutation({
      query: ({ newPassword, confirmPassword }) => ({
        url: 'set_password',
        method: 'POST',
        body: {
          newPassword,
          confirmPassword,
        },
      }),
      invalidatesTags: ['User'],
    }),

    // ─── Wishlist ───
    getWishlistIds: builder.query({
      query: () => 'user/wishlist/ids',
      providesTags: ['Wishlist'],
      transformResponse: (response) => response?.data || [],
    }),
    getWishlist: builder.query({
      query: () => 'user/wishlist',
      providesTags: ['Wishlist'],
      transformResponse: (response) => response?.data || [],
    }),
    toggleWishlist: builder.mutation({
      query: (entityId) => ({
        url: `user/wishlist/${entityId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Wishlist'],
    }),
    registerDevice: builder.mutation({
      query: ({ fcmToken, platform }) => ({
        url: 'user/register-device',
        method: 'POST',
        body: { fcmToken, platform },
      }),
    }),
    
    // ─── Notification Preferences ───
    getNotificationPreferences: builder.query({
      query: () => 'user/notification-preferences',
      providesTags: ['User'],
      transformResponse: (response) => response?.data || {},
    }),
    updateNotificationPreferences: builder.mutation({
      query: (preferences) => ({
        url: 'user/notification-preferences',
        method: 'PUT',
        body: preferences,
      }),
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
  useSetPasswordMutation,
  useGetWishlistIdsQuery,
  useGetWishlistQuery,
  useToggleWishlistMutation,
  useRegisterDeviceMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} = userApi;
