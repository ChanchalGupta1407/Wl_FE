import { api } from '@/store/services/api';

export const bookingApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getAllEntityData: builder.mutation({
            query: (body) => ({
                url: `/entities`,
                method: 'POST',
                body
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
                        })),
                        pagination: response.pagination || {
                            total: response.total || 0,
                            page: response.page || 1,
                            limit: response.limit || 10,
                            totalPages: response.totalPages || Math.ceil((response.total || 0) / (response.limit || 10))
                        }
                    };
                }
                return {
                    data: [],
                    pagination: {
                        total: 0,
                        page: 1,
                        limit: 10,
                        totalPages: 0
                    }
                };
            }
        }),
        getEntityDataById: builder.query({
            query: (id) => ({
                url: `entity/${id}`,  // Remove leading slash to prevent duplicate /api
                method: 'GET',
            }),
            provideTags: ['allEntitiesbyId'],
            transformResponse: (response) => {
                if (response && response.data) {
                    return {
                        data: response.data,
                    };
                }
                return {
                    data: [],
                };
            }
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
                params: { userId }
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
            }
        }),
        createPaymentOrder: builder.mutation({
            query: (payload) => ({
              url: '/create-payment-order',
              method: 'POST',
              body: {
                ...payload,
                userId: payload.bookingData.user_id // Make sure this matches your backend expectation
              }
            }),
            invalidatesTags: ['Transactions'],
          }),
      
          // Verify payment and create booking
          verifyPaymentAndCreateBooking: builder.mutation({
            query: (payload) => ({
              url: '/verify-and-create-booking',
              method: 'POST',
              body: payload,
            }),
            invalidatesTags: ['Transactions', 'Bookings'],
          }),
    })
});

export const {
    useGetAllEntityDataMutation,
    useGetEntityDataByIdQuery,
    useCreateBookingMutation,
    useGetTransactionsQuery,
    useCreatePaymentOrderMutation,
    useVerifyPaymentAndCreateBookingMutation
} = bookingApi;