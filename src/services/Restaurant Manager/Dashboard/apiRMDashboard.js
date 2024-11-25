import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const restaurantDashBoardApi = createApi({
  reducerPath: 'restaurantManagerDashboardapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getDashBoardData: builder.query({
      query: () => '/dashboard',
    })

  })
});

export const { useGetDashBoardDataQuery  } = restaurantDashBoardApi;