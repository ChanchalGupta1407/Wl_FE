import { api } from '@/store/services/api';

export const promoCodeApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Fetch promos for a specific entity (also returns global promos from backend)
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

    // Create a new promo code
    createPromoCode: builder.mutation({
      query: (body) => ({
        url: '/promo-codes/createPromoCode',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PromoCodes'],
    }),

    // Fetch all promo codes (admin use — uses the corrected GET / route)
    getPromoCodes: builder.query({
      query: ({ entity_id, is_active } = {}) => {
        const params = new URLSearchParams();
        if (entity_id) params.append('entity_id', entity_id);
        if (is_active !== undefined) params.append('is_active', is_active);
        const qs = params.toString();
        return {
          url: `/promo-codes${qs ? `?${qs}` : ''}`,
          method: 'GET',
        };
      },
      providesTags: ['PromoCodes'],
    }),

    // Fetch public promo codes (for unauthenticated users / workspace listing)
    getPublicPromoCodes: builder.query({
      query: ({ entity_id, is_active } = {}) => {
        const params = new URLSearchParams();
        if (entity_id) params.append('entity_id', entity_id);
        if (is_active !== undefined) params.append('is_active', is_active);
        const qs = params.toString();
        return {
          url: `/getPromoCodes${qs ? `?${qs}` : ''}`,
          method: 'GET',
        };
      },
      providesTags: ['PromoCodes'],
    }),

    // Delete a promo code
    deletePromoCode: builder.mutation({
      query: (id) => ({
        url: `/promo-codes/deletePromoCode/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['PromoCodes'],
    }),

    // Update a promo code
    updatePromoCode: builder.mutation({
      query: ({ id, body }) => ({
        url: `/promo-codes/updatePromoCode/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['PromoCodes'],
    }),

    // Validate a promo code for a specific booking (currently validated server-side
    // via calculateBookingPrice, but this endpoint is available for explicit pre-validation)
    validatePromoCodeForBooking: builder.mutation({
      query: (body) => ({
        url: '/promo-codes/validateForBooking',
        method: 'POST',
        body,
      }),
    }),

    // Clone an existing promo code with a new code name
    clonePromoCode: builder.mutation({
      query: ({ id, new_code }) => ({
        url: `/promo-codes/clone/${id}`,
        method: 'POST',
        body: { new_code },
      }),
      invalidatesTags: ['PromoCodes'],
    }),
  }),
});

export const {
  useCreatePromoCodeMutation,
  useGetPromoCodesQuery,
  useGetPublicPromoCodesQuery,
  useDeletePromoCodeMutation,
  useUpdatePromoCodeMutation,
  useGetPromoCodesByEntityQuery,
  useValidatePromoCodeForBookingMutation,
  useClonePromoCodeMutation,
} = promoCodeApi;
