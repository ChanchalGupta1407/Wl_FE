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
      query: (id, data) => ({
        url: `restaurant/${id}`,
        method: "PUT",
        body: data,
      }),
    }),
    addEntity: builder.mutation({
      query: (formData) => ({
        url: "restaurants",
        method: "POST",
        body: formData,
      }),
    }),
  }),
});

export const {
  useGetRestaurantsQuery,
  useGetRestaurantDetailsQuery,
  useUpdateRestaurantDetailsMutation,
  useAddEntityMutation
} = restaurantApi;