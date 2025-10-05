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
                url: `/entity/${id}`,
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
                url: '/bookings/create_booking',
                method: 'POST',
                body: bookingData,
            }),
            invalidatesTags: ['Bookings'],
        })
    })
});

export const {
    useGetAllEntityDataMutation,
    useGetEntityDataByIdQuery,
    useCreateBookingMutation
} = bookingApi;