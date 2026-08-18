import { api } from '@/store/services/api';

export const bookingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    calculateBookingPrice: builder.mutation({
      query: (body) => ({
        url: '/bookings/calculate-price',
        method: 'POST',
        body,
      }),
    }),
    getAllEntityData: builder.mutation({
      query: (body) => ({
        url: `/entities`,
        method: 'POST',
        body,
      }),
      provideTags: ['allEntities'],
    }),
    getWorkspaceCategories: builder.query({
      query: () => '/entities/workspace-categories',
      transformResponse: (response) => response?.categories ?? response?.data?.categories ?? [],
      providesTags: ['WorkspaceCategories'],
    }),

    getEntityDataById: builder.query({
      query: (id) => ({
        url: `entities/${id}`,
        method: 'GET',
      }),
      provideTags: ['allEntitiesbyId'],
    }),
    createBooking: builder.mutation({
      query: (bookingData) => ({
        url: '/bookings',
        method: 'POST',
        body: bookingData,
      }),
      invalidatesTags: ['Bookings', 'ProfessionalDashboard'],
    }),
    getTransactions: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: '/payment/transactions',
        method: 'GET',
        params: { userId, page, limit },
      }),
      providesTags: ['Transactions'],
      forceRefetch: ({ currentArg, previousArg }) => {
        return currentArg !== previousArg;
      },
    }),
    createPaymentOrder: builder.mutation({
      query: (payload) => ({
        url: '/payment/create-payment-order',
        method: 'POST',
        body: {
          ...payload,
        },
      }),
      invalidatesTags: ['Transactions'],
    }),
    verifyPaymentAndCreateBooking: builder.mutation({
      query: (payload) => ({
        url: '/payment/verify-and-create-booking',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['Transactions', 'Bookings', 'UserBookings', 'ProfessionalDashboard'],
    }),
    getUserBookingsByType: builder.query({
      query: ({ userId, type }) => ({
        url: `/users/${userId}/type`,
        method: 'GET',
        params: { type: type.toLowerCase() },
        credentials: 'include',
      }),
      providesTags: ['UserBookings'],
      transformResponse: (response) => {
        if (response?.success) {
          return response.data || [];
        }
        return [];
      },
    }),

    getUserBookings: builder.query({
      query: ({ userId, status }) => ({
        url: `/users/${userId}/all`,
        method: 'GET',
        params: { status }, // Pass status as a query parameter
        includes: 'credentials',
      }),
      providesTags: ['UserBookings'],
      transformResponse: (response) => {
        if (response?.success) {
          return response.data || [];
        }
        return [];
      },
    }),

    cancelBooking: builder.mutation({
      query: ({ bookingId, refund_type = 'credits' }) => ({
        url: `/cancel/${bookingId}`,
        method: 'PUT',
        body: { refund_type },
      }),
      invalidatesTags: ['UserBookings', 'ProfessionalDashboard'],
    }),
    extendBookingHours: builder.mutation({
      query: ({
        bookingId,
        extendedHours,
        newEndDate,
        newEndTime,
        paid_amount,
        payment_method,
        paymentId,
        points_redeemed,
      }) => ({
        url: `/bookings/${bookingId}/extend`,
        method: 'PUT',
        body: {
          extendedHours,
          newEndDate,
          newEndTime,
          paid_amount,
          payment_method,
          paymentId,
          points_redeemed,
        },
      }),
      invalidatesTags: ['Bookings', 'ProfessionalDashboard'],
    }),
    rescheduleBooking: builder.mutation({
      query: ({ bookingId, bookingData }) => ({
        url: `/bookings/${bookingId}/reschedule`,
        method: 'PUT',
        body: bookingData,
      }),
      invalidatesTags: ['UserBookings', 'Bookings', 'ProfessionalDashboard'],
    }),
    submitFeedback: builder.mutation({
      query: ({ bookingId, feedbackText, ratings, isAnonymous }) => ({
        url: `/feedback/booking/${bookingId}`,
        method: 'POST',
        body: { feedbackText, ratings, isAnonymous },
      }),
      invalidatesTags: ['UserBookings', 'PendingFeedback'],
    }),
    getPendingFeedback: builder.query({
      query: () => '/feedback/pending',
      providesTags: ['PendingFeedback'],
    }),
    addCredit: builder.mutation({
      query: (payload) => ({
        url: '/add-credit',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['UserBookings', 'ProfessionalDashboard'],
    }),
    getUserCreditBalance: builder.query({
      query: (userId) => ({
        url: `/creditpoint/user/${userId}/balance`,
        method: 'GET',
      }),
      providesTags: ['UserBookings'],
    }),
    getUserCreditHistory: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/creditpoint/user/${userId}/history`,
        method: 'GET',
        params: { page, limit },
      }),
      providesTags: ['UserBookings'],
    }),

    redeemPoints: builder.mutation({
      query: (payload) => ({
        url: `/redeem`,
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['UserBookings', 'ProfessionalDashboard'],
    }),
    getProfessionalDashboard: builder.query({
      query: (userId) => ({
        url: `/dashboard/professional`,
        method: 'GET',
        params: { userId },
      }),
      providesTags: ['ProfessionalDashboard'],
    }),
    updateBookingStatus: builder.mutation({
      query: ({ bookingId, status }) => ({
        url: `/bookings/${bookingId}/update-status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['UserBookings', 'Bookings', 'PendingFeedback', 'ProfessionalDashboard'],
    }),
    getConfirmedBookingsForEntity: builder.query({
      query: (entityId) => ({
        url: `/bookings/confirmed-for-entity/${entityId}`,
        method: 'GET',
      }),
      providesTags: ['UserBookings'],
    }),
    callWaiter: builder.mutation({
      query: (bookingId) => ({
        url: `/bookings/${bookingId}/call-waiter`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useCalculateBookingPriceMutation,
  useGetAllEntityDataMutation,
  useGetWorkspaceCategoriesQuery,
  useGetEntityDataByIdQuery,
  useCreateBookingMutation,
  useCreatePaymentOrderMutation,
  useVerifyPaymentAndCreateBookingMutation,
  useGetTransactionsQuery,
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
  useGetPendingFeedbackQuery,
  useAddCreditMutation,
  useGetUserCreditBalanceQuery, // Updated export name
  useGetUserCreditHistoryQuery,
  useGetProfessionalDashboardQuery,
  useGetUserBookingsByTypeQuery,
  useRedeemPointsMutation,
  useExtendBookingHoursMutation,
  useRescheduleBookingMutation,
  useUpdateBookingStatusMutation,
  useGetConfirmedBookingsForEntityQuery,
  useCallWaiterMutation,
} = bookingApi;
