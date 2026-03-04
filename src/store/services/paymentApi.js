import { api } from '@/store/services/api';

export const paymentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getKey: builder.query({
      query: () => 'getkey',
    }),
    checkout: builder.mutation({
      query: (amount) => ({
        url: 'payment/create-payment-order',
        method: 'POST',
        body: {
          amount,
        },
      }),
    }),
  }),
});

export const { useCheckoutMutation, useGetKeyQuery } = paymentApi;
