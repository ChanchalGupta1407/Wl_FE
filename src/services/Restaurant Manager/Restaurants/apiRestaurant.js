import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const restaurantApi = createApi({
  reducerPath: "restaurants",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getRestaurants: builder.query({
      query: () => "restaurants",
    }),
    getRestaurantDetails: builder.query({
      query: (id) => `restaurant/${id}`,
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
