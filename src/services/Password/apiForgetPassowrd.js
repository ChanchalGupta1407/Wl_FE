import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../utils/baseQueryWithAuth";

export const forgetPasswordApi = createApi({
  reducerPath: "forgetPassword", 
  baseQuery: baseQueryWithAuth, 
  tagTypes: ["User"],
  endpoints: (builder) => ({
    forgetPassword: builder.mutation({
      query: (email) => ({
        url: "forget_password", 
        method: "POST",
        body: { email }, 
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const { useForgetPasswordMutation } = forgetPasswordApi;
