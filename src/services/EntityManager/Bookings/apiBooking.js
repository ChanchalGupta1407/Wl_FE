import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const bookingApi = createApi({
  reducerPath: "bookingApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Booking"], 
  endpoints: (builder) => ({

    // Entities can see his respective bookings
    getBookings: builder.query({
      query: ({ status, limit = 10, page = 1 } = {}) => ({
        url: `bookings`,
        params: { ...(status && { status }), limit, page },
      }),
      providesTags: ["Booking"],
    }),

    // Entities can see specific booking details
    getBookingById: builder.query({
      query: (bookingId) => `bookings/${bookingId}`,
      providesTags: (result, error, bookingId) => [
        { type: "Booking", id: bookingId }
      ],
    }),

    // Filtering bookings by date, time, and status for entities
    filterByDateForEntity: builder.query({
      query: ({ visiting_date, fromTime, toTime, status, fromDate, toDate }) => ({
        url: `bookings/filter`,
        params: { 
          ...(visiting_date && { visiting_date }),
          ...(fromTime && { fromTime }),
          ...(toTime && { toTime }),
          ...(status && { status }),
          ...(fromDate && { fromDate }),
          ...(toDate && { toDate })
        },
      }),
      providesTags: ["Booking"],
    }),

    // entities can see bookings made for them
    getBookingsByUser: builder.query({
      query: (userId) => `bookings/user/${userId}`,
      providesTags: (result, error, userId) => [
        { type: "Booking", id: `USER_${userId}` }
      ],
    }),

    // Get previous bookings for entities it's all bookings to them
    getPrevBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `bookings/previous_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [
        { type: "Booking", id: `PREV_${userId}` }
      ],
    }),

    // Get upcoming bookings for entities it's all bookings to them
    getUpcomingBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `bookings/upcoming_bookings/${userId}`,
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