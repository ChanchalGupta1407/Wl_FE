import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const amenityApi = createApi({
  reducerPath: "amenities",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getAmenityMasterData: builder.query({
      query: () => "amenities",
    }),
    getSelectedAmenities: builder.query({
      query: (id) => `restaurants/${id}/amenities`,
    }),
  }),
});

export const { useGetAmenityMasterDataQuery, useGetSelectedAmenitiesQuery } =
  amenityApi;
