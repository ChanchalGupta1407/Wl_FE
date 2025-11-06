import { api } from '@/store/services/api';
import { handleApiError } from '@/utils/responseHelpers';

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
    getPastPayments: builder.query({
      query: () => '/subscriptions/payments/history',
      providesTags: ['PastPayments'],
    }),
  }),
});

export const { useVerifySubscriptionPaymentMutation, useGetPastPaymentsQuery } = subscriptionApi;
