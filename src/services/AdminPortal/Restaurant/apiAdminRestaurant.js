import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const adminRestaurantApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getRestaurant: builder.query({
      query: () => '/restaurants',
    })

  })
});

export const { useGetRestaurantQuery  } = adminRestaurantApi;