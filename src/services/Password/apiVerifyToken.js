import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../utils/baseQueryWithAuth";

export const verifyTokenApi = createApi({
  reducerPath: "verifyToken",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    verifyToken: builder.mutation({
      query: (token) => ({
        url: "/verify_token",
        method: "POST",
        body: { token },
      }),
      providesTags: ["User"],
    }),
  }),
});

export const { useVerifyTokenMutation } = verifyTokenApi;
