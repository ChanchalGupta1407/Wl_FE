import { api } from '@/store/services/api';

export const walletApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getWalletBalance: builder.query({
      query: () => '/wallet/details',
      providesTags: ['Wallet'],
    }),
    sendMoneyToEntity: builder.mutation({
      query: ({ entityId, amount }) => ({
        url: '/wallet/send-to-entity',
        method: 'POST',
        body: { entityId, amount },
      }),
      invalidatesTags: ['Wallet'],
    }),
  }),
});

export const { useGetWalletBalanceQuery, useSendMoneyToEntityMutation } = walletApi;
