import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = 'https://restaurant-be.workleisure.in/api';

const baseQueryWithAuth = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  });

  return baseQuery(args, api, extraOptions);
};

export const tableManagementApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getTables: builder.query({
      query: () => 'restaurant/tables',
    }),
    saveTables: builder.mutation({
      query: (tables) => ({
        url: 'restaurant/tables',
        method: 'POST',
        body: { tables },
      }),
    }),
    editTable: builder.mutation({
      query: ({ id, table_no, occupancy }) => ({
        url: `restaurant/table/${id}`,
        method: 'PUT',
        body: { table_no, occupancy },
      }),
    }),
    deleteTable: builder.mutation({
      query: (id) => ({
        url: `restaurant/table/${id}`,
        method: 'DELETE',
      }),
    }),

  })
});

export const { useGetTablesQuery,  useSaveTablesMutation, useEditTableMutation, useDeleteTableMutation } = tableManagementApi;