import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const restaurantApi = createApi({
  reducerPath: "restaurants",
  baseQuery: baseQueryWithAuth,
  tagTypes: ['ResProfile'],
  endpoints: (builder) => ({
    getRestaurants: builder.query({
      query: () => "restaurants",
      invalidatesTagsTags:['ResProfile'],
    }),
    getRestaurantDetails: builder.query({
      query: (id) => `restaurant/${id}`,
    }),
    updateRestaurantDetails: builder.mutation({
      query: ( {restaurantID, body} ) => {
        return {
          url: `restaurant/${restaurantID}`,
          method: "PUT",
          body
        };
      },
      invalidatesTags:['ResProfile'],
    }),
    addEntity: builder.mutation({
      query: (formData) => ({
        url: "restaurants",
        method: "POST",
        body: formData,
      }),
      invalidatesTags:['ResProfile']
    }),
  }),
});

export const {
  useGetRestaurantsQuery,
  useGetRestaurantDetailsQuery,
  useUpdateRestaurantDetailsMutation,
  useAddEntityMutation
} = restaurantApi;