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
    selectSubscription: builder.mutation({
      query: (id) => ({
        url: `subscription/${id}/opt`,
        method: "POST",
      }),
    })
  })
})

export const { useGetAllSubscriptionsQuery, useSelectSubscriptionMutation } = subscriptionApi;
