import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const adminDashBoardApi = createApi({
  reducerPath: 'dashboardapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getDashBoardData: builder.query({
      query: () => '/admin/dashboard',
    })

  })
});

export const { useGetDashBoardDataQuery  } = adminDashBoardApi;