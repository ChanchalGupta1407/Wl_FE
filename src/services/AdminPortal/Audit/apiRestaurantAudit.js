import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const restaurantAuditApi = createApi({
  reducerPath: 'auditapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    restaurantGetAudits: builder.query({
      query: () => '/restaurants',
    })

  })
});

export const { useRestaurantGetAuditsQuery  } = restaurantAuditApi;