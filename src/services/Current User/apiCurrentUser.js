import { createApi } from "@reduxjs/toolkit/query/react"
import { baseQueryWithAuth } from "../../utils/baseQueryWithAuth";

export const currentUserApi = createApi({
  reducerPath: "user",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    getCurrentUserDetails: builder.query({
    query: () => "user/details",
    providesTags:["User"]
    }),
    updateCurrentUserDetails: builder.mutation({
      query: (data) => ({
        url: "user",
        method: "PUT",
        body: data,
      }),
    }),
  })
})

export const {useGetCurrentUserDetailsQuery, useUpdateCurrentUserDetailsMutation} = currentUserApi;