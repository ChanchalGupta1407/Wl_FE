import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const referralTableApi = createApi({
  reducerPath: 'referralTableapi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['referralTables'],
  endpoints: (builder) => ({
    getReferralTableData: builder.query({
      query: () => '/restaurants',
      method: 'GET',
      providesTags:['referralTables'],
      transformResponse: (response) => {
        console.log("Raw API Response:", response);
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
        url: `/restaurant/${updatedData.restaurant_id}`,
        method: 'PUT',
        body: updatedData,
      }),
      invalidatesTags:['referralTables']
    }),


  })
});

export const { useGetReferralTableDataQuery , useEditReferralActionsMutation } = referralTableApi;