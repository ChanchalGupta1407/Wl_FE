import { api } from './api';

export const masterDataApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Amenities
    getAmenities: builder.query({
      query: () => '/masterdata?type=Amenity',
      providesTags: ['Amenity'],
    }),

    // Space Types
    getSpaceTypes: builder.query({
      query: () => '/masterdata?type=SpaceType',
      providesTags: ['SpaceType'],
    }),

    // Key Highlights
    getKeyHighlights: builder.query({
      query: () => '/masterdata?type=KeyHighlight',
      providesTags: ['KeyHighlight'],
    }),

    // GST Details
    getGstDetails: builder.query({
      query: (id) => `/masterdata/gst/${id}`,
      providesTags: (result, error, id) => [{ type: 'GST', id }],
    }),

    // Update GST Details
    updateGstDetails: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/masterdata/gst/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'GST', id }, 'Entity'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAmenitiesQuery,
  useGetSpaceTypesQuery,
  useGetKeyHighlightsQuery,
  useGetGstDetailsQuery,
  useUpdateGstDetailsMutation,
} = masterDataApi;
