import { api } from '@/store/services/api';

export const bookingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllEntityData: builder.mutation({
      query: (body) => ({
        url: `/entities`,
        method: 'POST',
        body,
      }),
      provideTags: ['allEntities'],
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
      invalidatesTags: ['Bookings'],
    }),
    getTransactions: builder.query({
      query: (userId) => ({
        url: '/transactions',
        method: 'GET',
        params: { userId },
      }),
      providesTags: ['Transactions'],
      // Only refetch if userId changes
      forceRefetch: ({ currentArg, previousArg }) => {
        return currentArg !== previousArg;
      },
    }),
    createPaymentOrder: builder.mutation({
      query: (payload) => ({
        url: '/create-payment-order',
        method: 'POST',
        body: {
          ...payload,
        },
      }),
      invalidatesTags: ['Transactions'],
    }),
    verifyPaymentAndCreateBooking: builder.mutation({
      query: (payload) => ({
        url: '/verify-and-create-booking',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['Transactions', 'Bookings', 'UserBookings'],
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
      query: (bookingId) => ({
        url: `/cancel/${bookingId}`,
        method: 'PUT',
      }),
      invalidatesTags: ['UserBookings'],
    }),
    submitFeedback: builder.mutation({
      query: ({ bookingId, feedbackText, ratings, isAnonymous }) => ({
        url: `/feedback/booking/${bookingId}`,
        method: 'POST',
        body: { feedbackText, ratings, isAnonymous },
      }),
      invalidatesTags: ['UserBookings'],
    }),
    addCredit: builder.mutation({
      query: (payload) => ({
        url: '/add-credit',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['UserBookings'],
    }),
    getUserCreditBalance: builder.query({
      query: (userId) => ({
        url: `/creditpoints/user/${userId}/balance`, // Updated URL
        method: 'GET',
      }),
      providesTags: ['UserBookings'],
      transformResponse: (response) => {
        try {
          const creditBalance = response?.data?.creditBalance ?? response?.creditBalance ?? 0;
          return { bookings: [], totalCreditPoints: creditBalance };
        } catch (e) {
          return { bookings: [], totalCreditPoints: 0 };
        }
      },
    }),
    redeemPoints: builder.mutation({
      query: (payload) => ({
        url: `/redeem`,
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['UserBookings'],
    }),
    getProfessionalDashboard: builder.query({
      query: (userId) => ({
        url: `/dashboard/professional`,
        method: 'GET',
        params: { userId },
      }),
      providesTags: ['ProfessionalDashboard'],
    }),
  }),
});

export const {
  useGetAllEntityDataMutation,
  useGetEntityDataByIdQuery,
  useCreateBookingMutation,
  useCreatePaymentOrderMutation,
  useVerifyPaymentAndCreateBookingMutation,
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
  useAddCreditMutation,
  useGetUserCreditBalanceQuery, // Updated export name
  useGetProfessionalDashboardQuery,
  useGetUserBookingsByTypeQuery,
  useRedeemPointsMutation,
} = bookingApi;
