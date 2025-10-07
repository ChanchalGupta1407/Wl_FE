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
          url: `entities/filter?${params.toString()}`,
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
        url: `/entity/${updatedData.entity_id}`,
        method: 'PUT',
        body: updatedData,
      }),
      invalidatesTags: ['referralTables'],
    }),
    getAllSubscriptions: builder.query({
      query: () => '/subscription',
      method: 'GET',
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
  useSelectSubscriptionMutation,
} = referralPartnerApi;
