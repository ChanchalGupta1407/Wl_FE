import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const reservationApi = createApi({
  reducerPath: "reservations",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["reservations"], // Tag type for caching
  endpoints: (builder) => ({
    getReservations: builder.query({
      query: () => `reservations`,
    }),
    filterByDateForRestaurant: builder.query({
      query: ({
        visiting_date,
        fromTime,
        toTime,
        status,
        fromDate,
        toDate,
      }) => {
        const url = `/restaurant/reservations/filter`;
        const params = {
          visiting_date,
          fromTime,
          toTime,
          status,
          fromDate,
          toDate,
        };
        return {
          url,
          params,
        };
      },
    }),
  }),
});

export const { useGetReservationsQuery, useFilterByDateForRestaurantQuery } =
  reservationApi;
