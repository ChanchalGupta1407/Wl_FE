import { api } from '@/services/api';

export const referralPartnerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashBoardDataReferral: builder.query({
      query: () => '/dashboard',
    }),
    postActions: builder.mutation({
        query: (tables) => ({
          url: '/entities',
          method: 'POST',
          body: { tables },
        }),
      }),
    getReferralTableData: builder.query({
      query: () => '/entities',
      method: 'GET',
      providesTags:['referralTables'],
      transformResponse: (response) => {
        if (response && Array.isArray(response.data)) {
          const res =  response.data.map((item, index) => ({
            ...item,
            serialNo: index + 1,
          }));
          response['data'] = res
          return response;
        }
      },
    }),
    editReferralActions: builder.mutation({
      query: (updatedData) => ({
        url: `/entity/${updatedData.entity_id}`,
        method: 'PUT',
        body: updatedData,
      }),
      invalidatesTags:['referralTables']
    }),
    getAllSubscriptions: builder.query({
    query: () => "/subscription",
    method: 'GET',
    }),
    selectSubscription: builder.mutation({
      query: (id) => ({
        url: `subscription/${id}/opt`,
        method: "POST",
      }),
    })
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
