import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const restaurantAuditApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    restaurantGetAudits: builder.query({
      query: () => '/audit',
    })

  })
});

export const { useRestaurantGetAuditsQuery  } = restaurantAuditApi;