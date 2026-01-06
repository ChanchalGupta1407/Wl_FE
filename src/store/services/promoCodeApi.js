import { api } from '@/store/services/api';

export const promoCodeApi = api.injectEndpoints({
	endpoints: (builder) => ({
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
			query: ({ id, ...body }) => ({
				url: `/updatePromoCode/${id}`,
				method: 'PUT',
				body,
			}),
			invalidatesTags: ['PromoCodes'],
		}),
	}),
});

export const {
	useCreatePromoCodeMutation,
	useGetPromoCodesQuery,
	useDeletePromoCodeMutation,
	useUpdatePromoCodeMutation,
} = promoCodeApi;