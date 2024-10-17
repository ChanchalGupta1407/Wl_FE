import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const restaurantApi = createApi({
  reducerPath: "restaurants",
  baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:3000/api" }),
  endpoints: (builder) => ({
    getRestaurants: builder.query({
      query: () => "restaurants",
    }),
    getRestaurantById: builder.query({
        query: (id) => `restaurants/${id}`,
      }),
  }),
});

export const { useGetRestaurantsQuery, useGetRestaurantByIdQuery } = restaurantApi;
