import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const subscriptionApi = createApi({
  reducerPath: "refPartnerSubs",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getAllSubscriptions: builder.query({
    query: () => "/subscription",
    method: 'GET',
    }),
  })
})

export const { useGetAllSubscriptionsQuery } = subscriptionApi;
