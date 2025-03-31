import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const bookingApi = createApi({
  reducerPath: "bookings",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["bookings"], // Tag type for caching
  endpoints: (builder) => ({
    getBookings: builder.query({
      query: () => `bookings`,
    }),
    filterByDateForEntity: builder.query({
      query: ({
        visiting_date,
        fromTime,
        toTime,
        status,
        fromDate,
        toDate,
      }) => {
        const url = `/entity/bookings/filter`;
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

export const { useGetBookingsQuery, useFilterByDateForEntityQuery } =
bookingApi;
