import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl='https://restaurant-be.workleisure.in/api';
// const baseUrl='http://localhost:3000/';

export const reservationApi = createApi({
  reducerPath: "reservations",
  baseQuery: fetchBaseQuery({ baseUrl:baseUrl }),
  endpoints: (builder) => ({
    getReservations: builder.query({
      query: () => `reservations`,
    }),
    filterByDateForRestaurant: builder.query({
      query: ({ visiting_date, fromTime, toTime, status }) => {
        // Construct the full URL manually (without base URL)
        const url = `/restaurant/reservations/filter`;
        const params = {
          visiting_date,  // e.g., '2024-09-20'
          fromTime,       // e.g., '12:00'
          toTime,         // e.g., '18:00'
          status          // Optional: if API accepts it
        };
        // Log the constructed URL and params to check
        console.log("API Request URL:", url);
        console.log("Query Parameters:", params);
 
        return {
          url,
          params
        };
      },
      providesTags: ['reservations'],  // For caching
    }),
  }),
});


export const {
  useGetReservationsQuery,
  useFilterByDateForRestaurantQuery,
} = reservationApi;
