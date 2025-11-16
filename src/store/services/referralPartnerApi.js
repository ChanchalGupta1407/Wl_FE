import { api } from '@/store/services/api';

export const referralPartnerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashBoardDataReferral: builder.query({
      query: () => '/dashboard/referral-partner',
    }),
    postActions: builder.mutation({
      query: (tables) => ({
        url: '/entities',
        method: 'POST',
        body: { tables },
      }),
    }),
    getReferralTableData: builder.query({
      query: ({ page = 1, limit = 10, fromDate, toDate, search, status, referrerId } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
          ...(fromDate && { fromDate: new Date(fromDate).toISOString() }),
          ...(toDate && { toDate: new Date(toDate).toISOString() }),
          ...(search && { entity_name: search.trim() }),
          ...(status && { status }),
          ...(referrerId && { referrerId }), // Add referrerId to params
        });
        const url = `referral/entities?${params.toString()}`;

        return {
          url,
          method: 'GET',
        };
      },
      providesTags: ['referralTables'],
      transformResponse: (response) => {
        if (response && response.data && Array.isArray(response.data)) {
          return {
            ...response,
            data: response.data.map((item, index) => ({
              ...item,
              serialNo: index + 1,
              referredOn: item.referredOn, // Corrected to use referredOn from backend
              status: item.referralStatus, // Corrected to use referralStatus from backend
            })),
            totalDocuments: response.pagination.total,
          };
        }
        // If response.data is not an array, return an empty array for data to prevent map error
        return {
          ...response,
          data: [],
          totalDocuments: 0,
        };
      },
    }),
    editReferralActions: builder.mutation({
      query: (updatedData) => ({
        url: `entities/${updatedData.entity_id}/profile`,
        method: 'PUT',
        body: updatedData,
      }),
      invalidatesTags: ['referralTables'],
    }),
    getAllSubscriptions: builder.query({
      query: () => '/plans',
      method: 'GET',
    }),
    getReferrerEarnings: builder.query({
      query: (referrerId) => `/referral/${referrerId}/earnings`,
    }),
    selectSubscription: builder.mutation({
      query: (id) => ({
        url: `subscription/${id}/opt`,
        method: 'POST',
      }),
    }),
    generateReferralCode: builder.mutation({
      query: () => ({
        url: '/referral',
        method: 'POST',
      }),
    }),
    requestPayout: builder.mutation({
      query: (body) => ({
        url: '/referral/request-payout',
        method: 'POST',
        body,
      }),
    }),
    applyReferralCode: builder.mutation({
      query: (body) => ({
        url: '/referral/apply-code',
        method: 'POST',
        body,
      }),
    }),
    updateReferralStatus: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/referral/${id}/status`,
        method: 'PUT',
        body,
      }),
    }),
    getPaymentMethods: builder.query({
      query: () => '/wallet/payment-methods',
      providesTags: ['PaymentMethods'],
    }),
    addPaymentMethod: builder.mutation({
      query: (body) => ({
        url: '/wallet/payment-methods',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PaymentMethods'],
    }),
    deletePaymentMethod: builder.mutation({
      query: (id) => ({
        url: `/wallet/payment-methods/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['PaymentMethods'],
    }),
    getWalletDetails: builder.query({
      query: () => '/wallet/details',
      providesTags: ['WalletDetails'],
    }),
    getWalletTransactions: builder.query({
      query: () => '/wallet/transactions',
      providesTags: ['WalletTransactions'],
    }),
    addMoneyToWallet: builder.mutation({
      query: (body) => ({
        url: '/wallet-transactions/add-money',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['WalletDetails'],
    }),
    redeemCoins: builder.mutation({
      query: (body) => ({
        url: '/wallet-transactions/redeem-coins',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['WalletDetails'],
    }),
  }),
});

export const {
  useGetDashBoardDataReferralQuery,
  usePostActionsMutation,
  useGetReferralTableDataQuery,
  useEditReferralActionsMutation,
  useGetAllSubscriptionsQuery,
  useGetReferrerEarningsQuery,
  useSelectSubscriptionMutation,
  useGenerateReferralCodeMutation,
  useRequestPayoutMutation,
  useApplyReferralCodeMutation,
  useUpdateReferralStatusMutation,
  useGetPaymentMethodsQuery,
  useAddPaymentMethodMutation,
  useDeletePaymentMethodMutation,
  useGetWalletDetailsQuery,
  useGetWalletTransactionsQuery,
  useAddMoneyToWalletMutation,
  useRedeemCoinsMutation,
} = referralPartnerApi;
