import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '@/utils/baseQueryWithAuth';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    'Brand',
    'Catalog',
    'Category',
    'Product',
    'Seller',
    'Amenities',
    'Spaces',
    'KeyHighlights',
    'UploadDoc',
    'Amenity',
    'SpaceType',
    'GST',
    'Booking',
    'ResProfile',
    'User',
    'Users',
    'referralTables',
    'MenuItem',
    'Plan',
    'Conversations',
    'PromoCodes',
    'Entities',
    'Notifications',
    'Wishlist',
    'CommunityPresence',
    'CommunityConnections',
    'Events',
    'Leads',
    'Campaigns',
    'CreditConfig',
    'WorkspaceCategories',
  ],
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (fileData) => ({
        url: '/upload-document',
        method: 'POST',
        body: fileData, // fileData should be a FormData object
        // No need to set Content-Type header for FormData, browser handles it
      }),
    }),
    getUserNotifications: builder.query({
      query: ({ page = 1, limit = 10, readStatus } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (readStatus !== undefined) params.append('readStatus', readStatus);
        return `/user/profile/notifications?${params.toString()}`;
      },
      providesTags: ['Notifications'],
    }),
    // Conversation Endpoints
    getConversations: builder.query({
      query: () => `/conversations`,
      providesTags: ['Conversations'],
    }),
    getConversationMessages: builder.query({
      query: ({ conversationId, page = 1, limit = 50 }) =>
        `/conversations/${conversationId}/messages?page=${page}&limit=${limit}`,
      providesTags: (result, error, { conversationId }) => [
        {
          type: 'Conversations',
          id: conversationId,
        },
      ],
      // Custom merge function for infinite scrolling
      serializeQueryArgs: ({ queryArgs }) => queryArgs.conversationId,
      merge: (currentCache, newItems, { arg }) => {
        if (arg.page === 1) {
          return newItems;
        } else {
          // Use .body to match backend response structure
          if (currentCache.body && newItems.body) {
            currentCache.body.unshift(...newItems.body);
          }
          return currentCache;
        }
      },
    }),
    createConversation: builder.mutation({
      query: (body) => ({
        url: `/conversations`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Conversations'],
    }),
    addParticipants: builder.mutation({
      query: ({ conversationId, newParticipantIds }) => ({
        url: `/conversations/${conversationId}/participants`,
        method: 'PUT',
        body: { newParticipantIds },
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        {
          type: 'Conversations',
          id: conversationId,
        },
      ],
    }),
    removeParticipant: builder.mutation({
      query: ({ conversationId, participantId }) => ({
        url: `/conversations/${conversationId}/participants/${participantId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        {
          type: 'Conversations',
          id: conversationId,
        },
      ],
    }),
    renameConversation: builder.mutation({
      query: ({ conversationId, name }) => ({
        url: `/conversations/${conversationId}/rename`,
        method: 'PUT',
        body: { name },
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        {
          type: 'Conversations',
          id: conversationId,
        },
      ],
    }),
    leaveConversation: builder.mutation({
      query: (conversationId) => ({
        url: `/conversations/${conversationId}/leave`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, conversationId) => [
        {
          type: 'Conversations',
          id: conversationId,
        },
      ],
    }),
    markMessagesAsRead: builder.mutation({
      query: (conversationId) => ({
        url: `/conversations/${conversationId}/read`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, conversationId) => [
        {
          type: 'Conversations',
          id: conversationId,
        },
      ],
    }),
    markNotificationAsOpened: builder.mutation({
      query: (notificationId) => ({
        url: `/user/profile/notifications/${notificationId}/open`,
        method: 'PUT',
      }),
      invalidatesTags: ['Notifications'],
    }),

    clearUserNotifications: builder.mutation({
      query: () => ({
        url: '/user/profile/notifications/clear',
        method: 'DELETE',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

// Export the new hooks
export const {
  useUploadFileMutation,
  useGetUserNotificationsQuery,
  useGetConversationsQuery,
  useGetConversationMessagesQuery,
  useCreateConversationMutation,
  useAddParticipantsMutation,
  useMarkMessagesAsReadMutation,
  useRemoveParticipantMutation,
  useRenameConversationMutation,
  useLeaveConversationMutation,
  useMarkNotificationAsOpenedMutation,
  useClearUserNotificationsMutation,
} = api;
