import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = 'https://auditmodule.workleisure.in';

export const auditApi = createApi({
  reducerPath: 'auditVerifications',
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getVerified: builder.mutation({
      query: (data) => ({
        url: `audit`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: data,
      }),
    }),
  }),
});

export const { useGetVerifiedMutation } = auditApi;
