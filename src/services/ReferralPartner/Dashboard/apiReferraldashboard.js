import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const referralDashBoardApi = createApi({
  reducerPath: 'referralDashboardapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getDashBoardData: builder.query({
      query: () => '/dashboard',
    })

  })
});

export const { useGetDashBoardDataQuery  } = referralDashBoardApi;
    ;