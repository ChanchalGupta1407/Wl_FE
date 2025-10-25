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
      query: ({ page = 1, limit = 10, fromDate, toDate, search, status } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
          ...(fromDate && { fromDate: new Date(fromDate).toISOString() }),
          ...(toDate && { toDate: new Date(toDate).toISOString() }),
          ...(search && { entity_name: search.trim() }),
          ...(status && { status }),
          activity_status: 'Deactive',
          audit_status: 'Pending',
        });

        return {
          url: `entities/search?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['referralTables'],
      transformResponse: (response) => {
        if (response && response.data) {
          return {
            ...response,
            data: response.data.data.map((item, index) => ({
              ...item,
              serialNo: index + 1,
              referredOn: item.createdAt,
              status: item.audit_status,
            })),
          };
        }
        return response;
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
} = referralPartnerApi;
