import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const tableManagementApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getTables: builder.query({
      query: () => 'entity/tables',
    }),
    saveTables: builder.mutation({
      query: (tables) => ({
        url: 'entity/tables',
        method: 'POST',
        body: { tables },
      }),
    }),
    editTable: builder.mutation({
      query: ({ id, table_no, occupancy }) => ({
        url: `entity/table/${id}`,
        method: 'PUT',
        body: { table_no, occupancy },
      }),
    }),
    deleteTable: builder.mutation({
      query: (id) => ({
        url: `entity/table/${id}`,
        method: 'DELETE',
      }),
    }),

  })
});

export const { useGetTablesQuery,  useSaveTablesMutation, useEditTableMutation, useDeleteTableMutation } = tableManagementApi;