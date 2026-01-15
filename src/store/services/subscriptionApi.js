import { api } from '@/store/services/api';
export const subscriptionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    verifySubscriptionPayment: builder.mutation({
      query: (paymentDetails) => ({
        url: '/subscriptions/verify-payment',
        method: 'POST',
        body: paymentDetails,
      }),
      invalidatesTags: ['SubscriptionStatus'],
    }),
    getSubscriptionStatus: builder.query({
      query: () => '/subscriptions/status',
      providesTags: ['SubscriptionStatus'],
    }),
    getPastPayments: builder.query({
      query: () => '/subscriptions/payments/history',
      providesTags: ['PastPayments'],
    }),
  }),
});

export const {
  useVerifySubscriptionPaymentMutation,
  useGetPastPaymentsQuery,
  useGetSubscriptionStatusQuery,
} = subscriptionApi;
