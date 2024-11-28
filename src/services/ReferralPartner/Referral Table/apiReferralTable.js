import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const referralTableApi = createApi({
  reducerPath: 'referralTableapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getReferralTableData: builder.query({
      query: () => '/restaurants',
      method: 'GET',
    })

  })
});

export const { useGetReferralTableDataQuery  } = referralTableApi;