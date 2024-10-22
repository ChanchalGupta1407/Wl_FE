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

export const reservationApi = createApi({
  reducerPath: "reservations",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getReservations: builder.query({
      query: () => `reservations`,
    }),
    filterByDateForRestaurant: builder.query({
      query: ({ fromDate, toDate, visiting_date, fromTime, toTime, status }) => ({
        url: `/restaurant/reservations/filter`,
        params: { fromDate, toDate, visiting_date, fromTime, toTime, status },
      }),
    }),
  }),
});

export const {
  useGetReservationsQuery,
  useFilterByDateForRestaurantQuery,
} = reservationApi;
