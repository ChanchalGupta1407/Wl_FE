import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const userManagementApi = createApi({
  reducerPath: 'UserApi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getUserManagement: builder.query({
      query: () => '/restaurants',
    })

  })
});

export const { useGetUserManagementQuery  } = userManagementApi;