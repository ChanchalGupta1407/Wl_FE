import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const amenityApi = createApi({
  reducerPath: "amenities",
  baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:3000/api" }),
  endpoints: (builder) => ({
    getAmenityMasterData: builder.query({
      query: () => "amenities",
    }),
    getSelectedAmenities: builder.query({
        query: (id) => `restaurants/${id}/amenities`,
      }),
  }),
});

export const {useGetAmenityMasterDataQuery, useGetSelectedAmenitiesQuery } = amenityApi;
