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
    addEntity: builder.mutation({
      query: (formData) => {
        console.log('FormData:', formData); // Log the formData here
        return {
          url: "restaurants",
          method: "POST",
          body: formData,
        };
      },
    }),    
  }),
});

export const {
  useGetRestaurantsQuery,
  useGetRestaurantDetailsQuery,
  useUpdateRestaurantDetailsMutation,
  useAddEntityMutation
} = restaurantApi;
