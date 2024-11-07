import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

// const baseUrl='https://restaurant-be.workleisure.in/api';
// const baseUrl='http://localhost:3000/';

// const baseQueryWithAuth = async (args, api, extraOptions) => {
//   const baseQuery = fetchBaseQuery({
//     baseUrl: baseUrl,
//     prepareHeaders: (headers) => {
//       let token = localStorage.getItem("token");

//       if (token) {
//         headers.set("Authorization", `Bearer ${token}`);
//       }
//       return headers;
//     },
//   });

//   return baseQuery(args, api, extraOptions);
// };

export const restaurantApi = createApi({
  reducerPath: "restaurants",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getRestaurants: builder.query({
      query: () => "restaurants",
    }),
    getRestaurantDetails: builder.query({
      query: () => "restaurantDetails",
    }),
    updateRestaurantDetails: builder.mutation({
      query: (data) => ({
        url: "restaurants",
        method: "PUT",
        body: data,
      }),
    }),
  }),
});

export const {
  useGetRestaurantsQuery,
  useGetRestaurantDetailsQuery,
  useUpdateRestaurantDetailsMutation,
} = restaurantApi;
