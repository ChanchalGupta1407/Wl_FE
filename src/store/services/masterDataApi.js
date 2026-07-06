import { api } from './api';

export const masterDataApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Amenities
    getAmenities: builder.query({
      query: () => '/masterdata?type=Amenity',
      providesTags: ['Amenity'],
    }),

    // Active Service Locations
    getActiveServiceLocations: builder.query({
      query: () => '/service-locations/active',
      providesTags: ['ServiceLocations'],
    }),

    // Admin Service Locations
    getAllServiceLocations: builder.query({
      query: () => '/service-locations/all',
      providesTags: ['ServiceLocations'],
    }),
    addServiceLocation: builder.mutation({
      query: (body) => ({
        url: '/service-locations',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ServiceLocations'],
    }),
    updateServiceLocationStatus: builder.mutation({
      query: ({ id, isActive }) => ({
        url: `/service-locations/${id}`,
        method: 'PUT',
        body: { isActive },
      }),
      invalidatesTags: ['ServiceLocations'],
    }),
    updateServiceLocationOnboardingCharge: builder.mutation({
      query: ({ id, onboardingCharge }) => ({
        url: `/service-locations/${id}/onboarding-charge`,
        method: 'PUT',
        body: { onboardingCharge },
      }),
      invalidatesTags: ['ServiceLocations'],
    }),
    deleteServiceLocation: builder.mutation({
      query: (id) => ({
        url: `/service-locations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ServiceLocations'],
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
  useGetActiveServiceLocationsQuery,
  useGetAllServiceLocationsQuery,
  useAddServiceLocationMutation,
  useUpdateServiceLocationStatusMutation,
  useUpdateServiceLocationOnboardingChargeMutation,
  useDeleteServiceLocationMutation,
  useGetSpaceTypesQuery,
  useGetKeyHighlightsQuery,
  useGetGstDetailsQuery,
  useUpdateGstDetailsMutation,
} = masterDataApi;
