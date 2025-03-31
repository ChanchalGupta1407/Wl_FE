import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const entityAuditApi = createApi({
  reducerPath: 'auditapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    entityGetAudits: builder.query({
      query: () => '/entities',
    })

  })
});

export const { useEntityGetAuditsQuery  } = entityAuditApi;