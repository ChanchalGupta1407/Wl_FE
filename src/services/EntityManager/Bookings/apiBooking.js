import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const bookingApi = createApi({
  reducerPath: "bookingApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Booking"],
  endpoints: (builder) => ({
   getBookings: builder.query({
  query: ({ status, limit = 10, page = 1 } = {}) => ({
    url: `/`, 
    params: { ...(status && { status }), limit, page },
  }),
  providesTags: ["Booking"],
}),

    getBookingById: builder.query({
      query: (bookingId) => `bookings/${bookingId}`,
      providesTags: (result, error, bookingId) => [
        { type: "Booking", id: bookingId }
      ],
    }),

 filterByDateForEntity: builder.query({
      query: ({ booking_start_date, booking_end_date, fromTime, toTime, status }) => {
        const params = {};
        if (booking_start_date) {
          const dateOnly = booking_start_date.split('T')[0];
          params.booking_start_date = dateOnly;
        }
        if (booking_end_date) {
          const dateOnly = booking_end_date.split('T')[0];
          params.booking_end_date = dateOnly;
        }
        
        if (fromTime) {
          params.fromTime = fromTime;
        }
        
        if (toTime) {
          params.toTime = toTime;
        }
        
        if (status) {
          params.status = status;
        }

        return {
          url: `/filter`,
          params,
        };
      },
      providesTags: ["Booking"],
    }),

    getBookingsByUser: builder.query({
      query: (userId) => `bookings/user/${userId}`,
      providesTags: (result, error, userId) => [
        { type: "Booking", id: `USER_${userId}` }
      ],
    }),

    getPrevBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/previous_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [
        { type: "Booking", id: `PREV_${userId}` }
      ],
    }),

    getUpcomingBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/upcoming_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [
        { type: "Booking", id: `UPCOMING_${userId}` }
      ],
    }),
  }),
});

export const {
  useGetBookingsQuery,
  useGetBookingByIdQuery,
  useFilterByDateForEntityQuery,
  useGetBookingsByUserQuery,
  useGetPrevBookingsQuery,
  useGetUpcomingBookingsQuery,
} = bookingApi;
