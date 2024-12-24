import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const amenityApi = createApi({
  reducerPath: "amenities",
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Amenities'], 
  endpoints: (builder) => ({
    getAmenityMasterData: builder.query({
      query: () => "amenities",
      providesTags: ['Amenities'],
    }),
    getSelectedAmenities: builder.query({
      query: (id) => `restaurants/${id}/amenities`,
    }),
  }),
});

export const { useGetAmenityMasterDataQuery, useGetSelectedAmenitiesQuery } =
  amenityApi;
