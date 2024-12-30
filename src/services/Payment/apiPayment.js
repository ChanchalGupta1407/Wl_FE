import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../utils/baseQueryWithAuth";

export const paymentApi = createApi({
  reducerPath: "payment", 
  baseQuery: baseQueryWithAuth, 
  endpoints: (builder) => ({
    getKey: builder.query({
        query: () => "getkey",
      }),
    checkout: builder.mutation({
        query: (amount) => ({
          url: "checkout", 
          method: "POST",
          body: {
            amount
          }
        }),
      }),
  }),
});

export const { useCheckoutMutation, useGetKeyQuery } = paymentApi;
