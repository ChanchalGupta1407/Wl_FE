import { api } from '@/store/services/api';

export const promoCodeApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPromoCodesByEntity: builder.query({
      query: ({ entityId, is_active }) => {
        let url = `/promo-codes/entity/${entityId}`;
        if (typeof is_active !== 'undefined') {
          url += `?is_active=${is_active}`;
        }
        return {
          url,
          method: 'GET',
        };
      },
      providesTags: ['PromoCodes'],
    }),
    createPromoCode: builder.mutation({
      query: (body) => ({
        url: '/createPromoCode',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PromoCodes'],
    }),

    getPromoCodes: builder.query({
      query: () => ({
        url: '/getPromoCodes',
        method: 'GET',
      }),
      providesTags: ['PromoCodes'],
    }),

    deletePromoCode: builder.mutation({
      query: (id) => ({
        url: `/deletePromoCode/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['PromoCodes'],
    }),

    updatePromoCode: builder.mutation({
      query: ({ id, body }) => ({
        url: `/updatePromoCode/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['PromoCodes'],
    }),

    // New endpoint for booking-specific validation
    validatePromoCodeForBooking: builder.mutation({
      query: (body) => ({
        url: '/promo-codes/validateForBooking',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useCreatePromoCodeMutation,
  useGetPromoCodesQuery,
  useDeletePromoCodeMutation,
  useUpdatePromoCodeMutation,
  useGetPromoCodesByEntityQuery,
  useValidatePromoCodeForBookingMutation,
} = promoCodeApi;
