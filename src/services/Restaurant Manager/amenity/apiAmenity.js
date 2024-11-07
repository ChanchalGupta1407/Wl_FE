import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

// const baseUrl='https://restaurant-be.workleisure.in/api';
// const baseUrl='http://localhost:3000/';

// const baseQueryWithAuth = async (args, api, extraOptions) => {
//   const token = localStorage.getItem("token");
//   const baseQuery = fetchBaseQuery({
//     baseUrl:baseUrl,
//     prepareHeaders: (headers) => {
//       let token1 = localStorage.getItem("token");

//       if (token1) {
//         headers.set("authorization", `Bearer ${token1}`);
//       }
//       return headers;
//     },
//   });

//   return baseQuery(args, api, extraOptions);
// };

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
