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
    filterByDate: builder.query({
      query: ({ fromDate, toDate, status }) => ({
        url: `reservations/filtered`,
        params: { fromDate, toDate, status },
      }),
    }),
  }),
});

export const {
  useGetReservationsQuery,
  useFilterByDateQuery,
} = reservationApi;
