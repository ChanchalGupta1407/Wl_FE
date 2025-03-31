import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const entityDashBoardApi = createApi({
  reducerPath: 'entityManagerDashboardapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getDashBoardData: builder.query({
      query: () => '/dashboard',
    })

  })
});

export const { useGetDashBoardDataQuery  } = entityDashBoardApi;