import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

// const baseUrl='https://restaurant-be.workleisure.in/api';
// const baseUrl = "http://localhost:3000/api";

// const baseQueryWithAuth = async (args, api, extraOptions) => {
//   const baseQuery = fetchBaseQuery({
//     baseUrl: baseUrl,
//     prepareHeaders: (headers) => {
//       let token = localStorage.getItem("token");

//       if (token) {
//         headers.set("Authorization", `Bearer ${token}`);
//       }
//       return headers;
//     },
//   });

//   return baseQuery(args, api, extraOptions);
// };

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
