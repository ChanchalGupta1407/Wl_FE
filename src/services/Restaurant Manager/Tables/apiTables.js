import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

// const baseUrl='https://restaurant-be.workleisure.in/api';
// const baseUrl='http://localhost:3000/api';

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

export const tableApi = createApi({
  reducerPath: "tables",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getTables: builder.query({
      query: () => "tables",
    }),
    getTablesForRestaurant: builder.query({
      query: () => "/restaurant/tables",
    })
  }),
});

export const { useGetTablesQuery, useGetTablesForRestaurantQuery } = tableApi;

// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// // Define your mock data
// const mockData = [
//   {
//     table_no: 1,
//     tableSize: 2,
//     _id: "66e7ead756f6a0ca23eab72e",
//     restaurantId: null,
//     occupancy: 10,
//     availableSeats: 8,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6187",
//     isAvailable: true,
//     totalCustomerVisited: 0,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 2,
//     tableSize: 4,
//     _id: "66e7ead756f6a0ca23eab72f",
//     restaurantId: null,
//     occupancy: 8,
//     availableSeats: 4,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6188",
//     isAvailable: false,
//     totalCustomerVisited: 5,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 3,
//     tableSize: 6,
//     _id: "66e7ead756f6a0ca23eab730",
//     restaurantId: null,
//     occupancy: 12,
//     availableSeats: 6,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6189",
//     isAvailable: true,
//     totalCustomerVisited: 3,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 4,
//     tableSize: 8,
//     _id: "66e7ead756f6a0ca23eab731",
//     restaurantId: null,
//     occupancy: 16,
//     availableSeats: 8,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6190",
//     isAvailable: false,
//     totalCustomerVisited: 7,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 5,
//     tableSize: 10,
//     _id: "66e7ead756f6a0ca23eab732",
//     restaurantId: null,
//     occupancy: 20,
//     availableSeats: 10,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6191",
//     isAvailable: true,
//     totalCustomerVisited: 2,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 6,
//     tableSize: 12,
//     _id: "66e7ead756f6a0ca23eab733",
//     restaurantId: null,
//     occupancy: 24,
//     availableSeats: 12,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6192",
//     isAvailable: false,
//     totalCustomerVisited: 4,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 7,
//     tableSize: 14,
//     _id: "66e7ead756f6a0ca23eab734",
//     restaurantId: null,
//     occupancy: 28,
//     availableSeats: 14,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6193",
//     isAvailable: true,
//     totalCustomerVisited: 6,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
//   {
//     table_no: 8,
//     tableSize: 16,
//     _id: "66e7ead756f6a0ca23eab735",
//     restaurantId: null,
//     occupancy: 32,
//     availableSeats: 16,
//     reservationsId: null,
//     userId: "64f610fe1d94d50f3a4e6194",
//     isAvailable: false,
//     totalCustomerVisited: 8,
//     createdAt: "2024-09-16T08:22:47.531Z",
//     updatedAt: "2024-09-16T08:22:47.531Z",
//     __v: 0,
//   },
// ];

// // Create the API
// export const tableApi = createApi({
//   reducerPath: "tables",
//   baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:3000/api" }),
//   endpoints: (builder) => ({
//     getTables: builder.query({
//       query: () => "tables",
//       // Add transformResponse to handle the API response and errors
//       transformResponse: (response, meta, error) => {
//         if (error) {
//           console.warn("API error encountered, returning mock data:", error);
//           return mockData;
//         }

//         // If the response is empty or invalid, return mock data
//         if (!response || response.length === 0) {
//           console.warn("API response is empty, using mock data.");
//           return mockData;
//         }

//         // Return the actual response if everything is fine
//         return response;
//       },
//     }),
//   }),
// });

// // Export the hook to use the query
// export const { useGetTablesQuery } = tableApi;
