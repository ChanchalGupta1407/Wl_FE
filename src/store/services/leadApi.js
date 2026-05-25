/**
 * @file leadApi.js
 * @description Dedicated RTK Query service for all CRM / Lead Management API calls.
 *
 * Extracted from adminApi.js to give leads their own focused service slice,
 * consistent with how bookingApi, eventApi, etc. are structured.
 *
 * All imports in Lead components should come from here — not adminApi.
 */
import { api } from './api';

export const leadApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminLeads: builder.query({
      query: () => '/admin/leads',
      providesTags: (result) =>
        result
          ? [
              ...(result?.data?.map((lead) => ({ type: 'Leads', id: lead._id })) || []),
              { type: 'Leads', id: 'LIST' },
            ]
          : [{ type: 'Leads', id: 'LIST' }],
    }),

    createAdminLead: builder.mutation({
      query: (body) => ({
        url: '/admin/leads',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Leads', id: 'LIST' }],
    }),

    getAdminLeadById: builder.query({
      query: (leadId) => `/admin/leads/${leadId}`,
      providesTags: (_result, _error, leadId) => [{ type: 'Leads', id: leadId }],
    }),

    updateAdminLead: builder.mutation({
      query: ({ leadId, ...body }) => ({
        url: `/admin/leads/${leadId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_result, _error, { leadId }) => [
        { type: 'Leads', id: leadId },
        { type: 'Leads', id: 'LIST' },
      ],
    }),

    addAdminLeadActivity: builder.mutation({
      query: ({ leadId, ...body }) => ({
        url: `/admin/leads/${leadId}/activities`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { leadId }) => [
        { type: 'Leads', id: leadId },
        { type: 'Leads', id: 'LIST' },
      ],
    }),

    deleteAdminLead: builder.mutation({
      query: (leadId) => ({
        url: `/admin/leads/${leadId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, leadId) => [
        { type: 'Leads', id: leadId },
        { type: 'Leads', id: 'LIST' },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAdminLeadsQuery,
  useCreateAdminLeadMutation,
  useGetAdminLeadByIdQuery,
  useUpdateAdminLeadMutation,
  useAddAdminLeadActivityMutation,
  useDeleteAdminLeadMutation,
} = leadApi;
