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
      transformResponse: (response) => {
        if (response && response.data) {
          return {
            data: response.data.map((item, index) => ({
              ...item,
              serialNo: index + 1,
              referredOn: item.createdAt,
              status: item.audit_status,
              pricePerHour: item.pricePerHour || 0, 
            })),
            pagination: response.pagination || {
              total: response.total || 0,
              page: response.page || 1,
              limit: response.limit || 10,
              totalPages:
                response.totalPages || Math.ceil((response.total || 0) / (response.limit || 10)),
            },
          };
        }
        return {
          data: [],
          pagination: {
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 0,
          },
        };
      },
    }),
    getEntityDataById: builder.query({
      query: (id) => ({
        url: `entity/${id}`,
        method: 'GET',
      }),
      provideTags: ['allEntitiesbyId'],
      transformResponse: (response) => {
        if (response && response.data) {
          return {
            data: {
              ...response.data,
              pricePerHour: response.data.pricePerHour || 0,
            },
          };
        }
        return {
          data: [],
        };
      },
    }),
    createBooking: builder.mutation({
      query: (bookingData) => ({
        url: '/create_booking',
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
      transformResponse: (response) => {
        if (response?.success) {
          return response.data || [];
        }
        return [];
      },
      // Only run the query if we have a userId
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
    getUserBookings: builder.query({
      query: (userId) => ({
        url: `users/${userId}/bookings/all`,
        method: 'GET',
        includes: 'credentials',
      }),
      providesTags: ['UserBookings'],
      transformResponse: (response) => {
        if (response?.success) {
          return response.data || [];
        }
        return [];
            }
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
              url: '/feedback',
              method: 'POST',
              body: { bookingId, feedbackText, ratings, isAnonymous },
            }),
            invalidatesTags: ['UserBookings'], 
          }),
          addCredit: builder.mutation({
            query: (payload) => ({
              url: '/add-credit',
              method: 'POST',
              body: payload
            }),
            invalidatesTags: ['UserBookings']
          }),
          getUserCreditPoints: builder.query({
            query: (userId) => ({
              url: `/creditpoints/${userId}`,
              method: 'GET',
            }),
            providesTags: ['UserBookings'],
            transformResponse: (response) => {
              if (response?.success) {
                return {
                  bookings: response.bookings || [],
                  totalCreditPoints: response.totalCreditPoints || 0,
                };
              }
              return { bookings: [], totalCreditPoints: 0 };
            },
          }),
          redeemPoints : builder.mutation({
            query: (payload) =>({
              url: `/redeem`,
              method: 'POST',
              body: payload
            }),
            invalidatesTags: ['UserBookings']
          })
        })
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
    useGetUserCreditPointsQuery,
    useRedeemPointsMutation,
} = bookingApi;
