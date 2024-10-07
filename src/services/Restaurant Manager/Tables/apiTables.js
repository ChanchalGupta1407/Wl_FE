import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const tableApi = createApi({
    reducerPath: 'tables',
    baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:3000/api' }),
    endpoints: (builder) => ({
        getTables: builder.query({
            query: () => 'tables',
        })
    })
})

export const { useGetTablesQuery } = tableApi;