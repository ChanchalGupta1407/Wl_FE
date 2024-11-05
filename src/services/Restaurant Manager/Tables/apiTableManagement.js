import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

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