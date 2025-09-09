import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const masterDataApi = createApi({
  reducerPath: 'masterDataApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Amenities', 'Spaces','KeyHighlights'],
  endpoints: (builder) => ({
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
      query: ({ id, userId }) => ({
        url: `highlights/${id}`,
        method: 'DELETE',
        body: { userId },
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
  })
});

export const {
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
  useAddAmenityDataMutation,
  useAddSpaceDataMutation,
  useGetAdminHighlightsQuery,
  useAddAdminHighlightMutation,
  useGetEntityHighlightsQuery,
  useGetEntityOwnHighlightsQuery,
  useGetAvailableAdminHighlightsQuery,
  useSelectAdminHighlightMutation,
  useUnselectAdminHighlightMutation,
  useUpdateHighlightMutation,
  useDeleteHighlightMutation,
  useAddCustomHighlightMutation,
} = masterDataApi;