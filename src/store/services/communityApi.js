import { api } from '@/store/services/api';

export const communityApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Presence (Check-in / Check-out)
    checkIn: builder.mutation({
      query: (body) => ({
        url: '/community/check-in',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CommunityPresence'],
    }),
    checkOut: builder.mutation({
      query: (body) => ({
        url: '/community/check-out',
        method: 'DELETE',
        body,
      }),
      invalidatesTags: ['CommunityPresence'],
    }),

    // People at Venue
    getPeopleAtVenue: builder.query({
      query: (venueId) => ({
        url: `/community/venue/${venueId}/people`,
        method: 'GET',
      }),
      providesTags: ['CommunityPresence'],
    }),

    // Connection Requests
    sendConnectionRequest: builder.mutation({
      query: (body) => ({
        url: '/community/connect',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CommunityConnections'],
    }),
    respondToConnection: builder.mutation({
      query: ({ connectionId, action }) => ({
        url: `/community/connect/${connectionId}/respond`,
        method: 'PUT',
        body: { action },
      }),
      invalidatesTags: ['CommunityConnections', 'Conversations'],
    }),
    getConnections: builder.query({
      query: (type) => ({
        url: '/community/connections',
        method: 'GET',
        params: { type },
      }),
      providesTags: ['CommunityConnections'],
    }),

    // Block & Report
    blockConnection: builder.mutation({
      query: (connectionId) => ({
        url: `/community/connect/${connectionId}/block`,
        method: 'PUT',
      }),
      invalidatesTags: ['CommunityConnections'],
    }),

    updateCommunitySettings: builder.mutation({
      query: (settings) => ({
        url: '/community/settings',
        method: 'PUT',
        body: settings,
      }),
      invalidatesTags: ['CommunityPresence'], // Affects visibility lists
    }),

    reportConnection: builder.mutation({
      query: ({ connectionId, reason }) => ({
        url: `/community/connect/${connectionId}/report`,
        method: 'PUT',
        body: { reason },
      }),
      // Reports don't necessarily invalidate local UI state immediately
    }),

    // Community Feed (Posts)
    getCommunityPosts: builder.query({
      query: ({ venueId, page = 1, limit = 20 }) => ({
        url: `/community/venue/${venueId}/posts`,
        method: 'GET',
        params: { page, limit },
      }),
      providesTags: ['CommunityPosts'],
    }),
    getGlobalPosts: builder.query({
      query: ({ page = 1, limit = 20 } = {}) => ({
        url: '/community/posts/global',
        method: 'GET',
        params: { page, limit },
      }),
      providesTags: ['CommunityPosts'],
    }),
    getMyPosts: builder.query({
      query: ({ page = 1, limit = 20 } = {}) => ({
        url: '/community/posts/me',
        method: 'GET',
        params: { page, limit },
      }),
      providesTags: ['CommunityPosts'],
    }),
    
    createCommunityPost: builder.mutation({
      query: ({ venueId, formData }) => ({
        url: `/community/venue/${venueId}/posts`,
        method: 'POST',
        body: formData,
      }),
      // Optimistically prepend the new post into the relevant cache so images
      // and polls appear instantly without waiting for a full refetch.
      async onQueryStarted({ venueId, formData }, { dispatch, queryFulfilled, getState }) {
        try {
          const { data: result } = await queryFulfilled;
          const newPost = result?.data;
          if (!newPost) return;

          const isGlobal = formData.isGlobal || venueId === 'global';

          // Helper: prepend into a cached query result
          const prepend = (endpointName, args) => {
            dispatch(
              communityApi.util.updateQueryData(endpointName, args, (draft) => {
                if (draft?.data) {
                  draft.data.unshift(newPost);
                }
              }),
            );
          };

          if (isGlobal) {
            // Update global feed cache (page 1)
            prepend('getGlobalPosts', { page: 1 });
          } else {
            // Update venue feed cache
            prepend('getCommunityPosts', { venueId, page: 1 });
          }
          // Always update myPosts feed
          prepend('getMyPosts', { page: 1 });
        } catch {
          // If mutation failed, invalidating tags will handle clean-up
        }
      },
      invalidatesTags: ['CommunityPosts'],
    }),

    // Entity Group Chat
    getEntityGroupChat: builder.query({
      query: (venueId) => ({
        url: `/community/venue/${venueId}/chat`,
        method: 'GET',
      }),
      // Does not provide standard tags as it usually just returns an ID to route to the chat socket
    }),

    voteInPoll: builder.mutation({
      query: ({ postId, optionId }) => ({
        url: `/community/posts/${postId}/vote`,
        method: 'PUT',
        body: { optionId },
      }),
      invalidatesTags: ['CommunityPosts'],
    }),

    likePost: builder.mutation({
      query: (postId) => ({
        url: `/community/posts/${postId}/like`,
        method: 'PUT',
      }),
      invalidatesTags: ['CommunityPosts'],
    }),
    addComment: builder.mutation({
      query: ({ postId, content }) => ({
        url: `/community/posts/${postId}/comments`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: ['CommunityPosts'],
    }),
    deleteComment: builder.mutation({
      query: ({ postId, commentId }) => ({
        url: `/community/posts/${postId}/comments/${commentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CommunityPosts'],
    }),
    updateCommunityPost: builder.mutation({
      query: ({ postId, content }) => ({
        url: `/community/posts/${postId}`,
        method: 'PUT',
        body: { content },
      }),
      invalidatesTags: ['CommunityPosts'],
    }),
    deleteCommunityPost: builder.mutation({
      query: (postId) => ({
        url: `/community/posts/${postId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CommunityPosts'],
    }),

    getMutualConnections: builder.query({
      query: (targetUserId) => ({
        url: `/community/connections/${targetUserId}/mutual`,
        method: 'GET',
      }),
    }),
    discoverPeople: builder.query({
      query: () => ({
        url: `/community/discover`,
        method: 'GET',
      }),
    }),

    // Admin Abuse Metrics
    getAbuseMetrics: builder.query({
      query: () => '/community/admin/abuse-metrics',
    }),
  }),
});

export const {
  useCheckInMutation,
  useCheckOutMutation,
  useGetPeopleAtVenueQuery,
  useSendConnectionRequestMutation,
  useRespondToConnectionMutation,
  useGetConnectionsQuery,
  useBlockConnectionMutation,
  useReportConnectionMutation,
  useUpdateCommunitySettingsMutation,
  useGetAbuseMetricsQuery,
  useGetCommunityPostsQuery,
  useGetGlobalPostsQuery,
  useGetMyPostsQuery,
  useCreateCommunityPostMutation,
  useLazyGetEntityGroupChatQuery,
  useVoteInPollMutation,
  useLikePostMutation,
  useAddCommentMutation,
  useDeleteCommentMutation,
  useUpdateCommunityPostMutation,
  useDeleteCommunityPostMutation,
  useGetMutualConnectionsQuery,
  useDiscoverPeopleQuery,
} = communityApi;
