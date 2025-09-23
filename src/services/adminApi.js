import { api } from '@/services/api';

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    entityGetAudits: builder.query({
      query: ({
        page = 1,
        limit = 10,
        fromDate,
        toDate,
        entity_name,
        status,
        activity_status,
        audit_status,
      } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
        });

        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        if (entity_name) params.append("entity_name", entity_name);
        if (status) params.append("status", status);
        if (activity_status) params.append("activity_status", activity_status);
        if (audit_status) params.append("audit_status", audit_status);

        return `/admin/entities?${params.toString()}`;
      },
    }),
    getDashBoardDataAdmin: builder.query({
      query: () => '/dashboard',
    }),
    getEntity: builder.query({
      query: ({
        page = 1,
        limit = 10,
        fromDate,
        toDate,
        entity_name,
        status,
        activity_status,
        audit_status,
      } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
        });

        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        if (entity_name) params.append("entity_name", entity_name);
        if (status) params.append("status", status);
        if (activity_status) params.append("activity_status", activity_status);
        if (audit_status) params.append("audit_status", audit_status);

        return `/admin/entities?${params.toString()}`;
      },
    }),
    getAdminAmenityMasterData: builder.query({
      query: () => "amenities",
      providesTags: ['Amenities'],
    }),
    addAmenityData: builder.mutation({
      query: (amenityData) => ({
        url: 'amenities',
        method: 'POST',
        body: amenityData,
      }),
      invalidatesTags: ['Amenities'],
    }),
    getAdminSpaceMasterData: builder.query({
      query: () => "spacetypes",
      providesTags: ['Spaces'],
    }),
    addSpaceData: builder.mutation({
      query: (spaceData) => ({
        url: 'spacetypes',
        method: 'POST',
        body: spaceData ,
      }),
      invalidatesTags: ['Spaces'],
    }),
    getAdminHighlights: builder.query({
      query: (adminId) => `admin/${adminId}/highlights`,
      providesTags: ['KeyHighlights'],
    }),
    addAdminHighlight: builder.mutation({
      query: (highlightData) => ({
        url: 'admin/highlights',
        method: 'POST',
        body: highlightData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    getEntityHighlights: builder.query({
      query: (entityId) => `entity/${entityId}/highlights`,
      providesTags: ['KeyHighlights'],
    }),
    getEntityOwnHighlights: builder.query({
      query: (entityId) => `entity/${entityId}/own-highlights`,
      providesTags: ['KeyHighlights'],
    }),
    getAvailableAdminHighlights: builder.query({
      query: (entityId) => `entity/${entityId}/available-admin-highlights`,
      providesTags: ['KeyHighlights'],
    }),
    selectAdminHighlight: builder.mutation({
      query: (selectionData) => ({
        url: 'entity/select-highlight',
        method: 'POST',
        body: selectionData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    unselectAdminHighlight: builder.mutation({
      query: (unselectionData) => ({
        url: 'entity/unselect-highlight',
        method: 'POST',
        body: unselectionData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    updateHighlight: builder.mutation({
      query: ({ id, ...updateData }) => ({
        url: `highlights/${id}`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    addCustomHighlight: builder.mutation({
      query: (highlightData) => ({
        url: 'entity/custom-highlights',
        method: 'POST',
        body: highlightData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    deleteHighlight: builder.mutation({
      query: ({ entityId, highlightId }) => ({
        url: `highlights/${entityId}/${highlightId}`,
        method: "DELETE",
      }),
    }),
    getUserManagement: builder.query({
      query: () => '/users',
    }),
    getVisitorAnalytics: builder.query({
      query: ({ country, days }) => {
        const params = new URLSearchParams();
        if (country) params.append('country', country);
        if (days) params.append('days', days);
        return `/visitors/analytics?${params.toString()}`;
      },
    }),
    getVerified: builder.mutation({
      query: (data) => ({
        url: `https://auditmodule.workleisure.in/audit`,
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: data,
      }),
    }),
  }),
});

export const {
  useEntityGetAuditsQuery,
  useGetDashBoardDataAdminQuery,
  useGetEntityQuery,
  useGetAdminAmenityMasterDataQuery,
  useAddAmenityDataMutation,
  useGetAdminSpaceMasterDataQuery,
  useAddSpaceDataMutation,
  useGetAdminHighlightsQuery,
  useAddAdminHighlightMutation,
  useGetEntityHighlightsQuery,
  useGetEntityOwnHighlightsQuery,
  useGetAvailableAdminHighlightsQuery,
  useSelectAdminHighlightMutation,
  useUnselectAdminHighlightMutation,
  useUpdateHighlightMutation,
  useAddCustomHighlightMutation,
  useDeleteHighlightMutation,
  useGetUserManagementQuery,
  useGetVisitorAnalyticsQuery,
  useGetVerifiedMutation,
} = adminApi;
