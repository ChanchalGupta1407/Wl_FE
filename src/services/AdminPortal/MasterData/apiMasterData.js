import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const masterDataApi = createApi({
  reducerPath: 'masterDataApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Amenities', 'Spaces'],
  endpoints: (builder) => ({
    getAdminSpaceMasterData: builder.query({
      query: () => "spacetypes",
      providesTags: ['Spaces'],
    }),
    getAdminAmenityMasterData: builder.query({
      query: () => "amenities",
      providesTags: ['Amenities'],
    }),
    addAmenityData: builder.mutation({
      query: (amenityData) => ({
        url: 'amenities',
        method: 'POST',
        body:  amenityData ,
      }),
      invalidatesTags: ['Amenities'],
    }),
    addSpaceData: builder.mutation({
        query: (spaceData) => ({
          url: 'spacetypes',
          method: 'POST',
          body: spaceData ,
        }),
        invalidatesTags: ['Spaces'],
      }),
  })
});

export const {useGetAdminAmenityMasterDataQuery, useGetAdminSpaceMasterDataQuery, useAddAmenityDataMutation, useAddSpaceDataMutation } = masterDataApi;