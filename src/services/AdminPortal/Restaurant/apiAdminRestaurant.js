import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const adminEntityApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getEntity: builder.query({
      query: () => '/entitys',
    })

  })
});

export const { useGetEntityQuery  } = adminEntityApi;