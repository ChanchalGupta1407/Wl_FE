import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../utils/baseQueryWithAuth";

export const userApi = createApi({
  reducerPath: "userPasswordChange",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    updatePassword: builder.mutation({
      query: (newPassword) => ({
        url: "user",
        method: "PUT",
        body: { password: newPassword },
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const { useUpdatePasswordMutation } = userApi;
