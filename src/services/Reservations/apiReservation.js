import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl='https://restaurant-be.workleisure.in';
// const baseUrl='http://localhost:3000/api';

export const reservationApi = createApi({
    reducerPath: 'reservations',
    baseQuery: fetchBaseQuery({ baseUrl:  baseUrl }),
    endpoints: (builder) => ({
      getReservations: builder.query({
        query: () => `reservations`,
      }),
      // getReservationById: builder.query({
      //   query: (id) => `reservations/${id}`,
      // }),
      createReservation: builder.mutation({
        query: (newReservation) => ({
          url: 'reservations',
          method: 'POST',
          body: newReservation,
        }),
      }),
      updateReservation: builder.mutation({
        query: ({ id, updatedReservation }) => ({
          url: `reservations/${id}`,
          method: 'PUT',
          body: updatedReservation,
        }),
      }),
      deleteReservation: builder.mutation({
        query: (id) => ({
          url: `reservations/${id}`,
          method: 'DELETE',
        }),
      }),
      filterReservationsByVisitingDate: builder.query({
        query: (visitingDate) => `reservations?visitingDate=${visitingDate}`,
      }),
    }),
  })


 
export const { useGetReservationsQuery,
  useGetReservationByIdQuery,
  useCreateReservationMutation,
  useUpdateReservationMutation,
  useDeleteReservationMutation,
  useFilterReservationsByVisitingDateQuery,
} = reservationApi;