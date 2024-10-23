import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseQueryWithAuth = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: "http://localhost:3000/api",
    prepareHeaders: (headers) => {
      let token = localStorage.getItem("token");

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  });

  return baseQuery(args, api, extraOptions);
};

// export const reservationApi = createApi({
//   reducerPath: "reservations",
//   baseQuery: baseQueryWithAuth,
//   endpoints: (builder) => ({
//     getReservations: builder.query({
//       query: () => `reservations`,
//     }),
//     filterByDateForRestaurant: builder.query({
//       query: ({ fromDate, toDate, visiting_date, fromTime, toTime, status }) => ({
//         url: `/restaurant/reservations/filter`,
//         params: { fromDate, toDate, visiting_date, fromTime, toTime, status },
//         providesTags:['reservations']
//       }),
//     }),
//   }),
// });

export const reservationApi = createApi({
  reducerPath: "reservations",
  baseQuery: baseQueryWithAuth,
  tagTypes: ['reservations'], // Tag type for caching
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
