import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const restaurantApi = createApi({
  reducerPath: "restaurants",
  baseQuery: baseQueryWithAuth,
  tagTypes: ['ResProfile'],
  endpoints: (builder) => ({
    getRestaurants: builder.query({
      query: () => "restaurants",
      providesTags:['ResProfile'],
    }),
    getRestaurantDetails: builder.query({
      query: (id) => `restaurant/${id}`,
    }),
    updateRestaurantDetails: builder.mutation({
      query: ( {restaurantID, body} ) => {
        console.log("Updating restaurant details with ID:", restaurantID);
        console.log("Data:", body);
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
    }),
  }),
});

export const {
  useGetRestaurantsQuery,
  useGetRestaurantDetailsQuery,
  useUpdateRestaurantDetailsMutation,
  useAddEntityMutation
} = restaurantApi;