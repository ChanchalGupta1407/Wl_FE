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
    createSendMoneyOrder: builder.mutation({
      query: (body) => ({
        url: '/wallet/send-money/create-order',
        method: 'POST',
        body,
      }),
    }),
    verifySendMoneyPayment: builder.mutation({
      query: (body) => ({
        url: '/wallet/send-money/verify',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet'],
    }),
    getEntityWalletTransactions: builder.query({
      query: () => '/wallet/entity/transactions',
      providesTags: ['WalletTransactions'],
    }),
    createCashoutRequest: builder.mutation({
      query: (amount) => ({
        url: '/wallet/cashout-request',
        method: 'POST',
        body: { amount },
      }),
      invalidatesTags: ['WalletTransactions', 'Wallet'],
    }),
    getAllCashoutRequests: builder.query({
      query: () => '/wallet/admin/cashout-requests',
      providesTags: ['CashoutRequests'],
    }),
    completeCashout: builder.mutation({
      query: (transactionId) => ({
        url: '/wallet/cashout-complete',
        method: 'POST',
        body: { transactionId },
      }),
      invalidatesTags: ['CashoutRequests', 'WalletTransactions'],
    }),
    manualSettleCashout: builder.mutation({
      query: (transactionId) => ({
        url: '/wallet/cashout-manual-settle',
        method: 'POST',
        body: { transactionId },
      }),
      invalidatesTags: ['CashoutRequests', 'WalletTransactions'],
    }),
    rejectCashout: builder.mutation({
      query: (transactionId) => ({
        url: '/wallet/cashout-reject',
        method: 'POST',
        body: { transactionId },
      }),
      invalidatesTags: ['CashoutRequests', 'WalletTransactions'],
    }),
  }),
});

export const {
  useGetWalletBalanceQuery,
  useSendMoneyToEntityMutation,
  useGetEntityWalletTransactionsQuery,
  useCreateCashoutRequestMutation,
  useGetAllCashoutRequestsQuery,
  useCompleteCashoutMutation,
  useManualSettleCashoutMutation,
  useRejectCashoutMutation,
  useCreateSendMoneyOrderMutation,
  useVerifySendMoneyPaymentMutation,
} = walletApi;
