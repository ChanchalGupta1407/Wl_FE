import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const referralTableApi = createApi({
  reducerPath: 'referralTableapi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['referralTables'],
  endpoints: (builder) => ({
    getReferralTableData: builder.query({
    query: ({ 
      page = 1, 
      limit = 10, 
      fromDate, 
      toDate, 
      search,
      status 
    } = {}) => {
      const params = new URLSearchParams({
        page,
        limit,
        ...(fromDate && { fromDate: new Date(fromDate).toISOString() }),
        ...(toDate && { toDate: new Date(toDate).toISOString() }),
        ...(search && { entity_name: search.trim() }),
      });

      return {
        url: `/filter?${params.toString()}`,
        method: 'POST',
        body: {
          status,
          activity_status: 'Deactive',
          audit_status: 'Pending',
          ...(status && { status })
        }
      };
    },
    providesTags: ['referralTables'],
    transformResponse: (response) => {
      if (response && response.data) {
        const transformedData = {
          ...response,
          data: response.data.map((item, index) => ({
            ...item,
            serialNo: index + 1,
            referredOn: item.createdAt,
            status: item.audit_status
          }))
        };
        return transformedData;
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
      invalidatesTags:['referralTables']
    }),


  })
});

export const { useGetReferralTableDataQuery , useEditReferralActionsMutation } = referralTableApi;