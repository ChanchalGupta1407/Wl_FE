import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../utils/baseQueryWithAuth";

export const userApi = createApi({
  reducerPath: "userPasswordChange",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    updateCurrentUserPassword: builder.mutation({
      query: (newPassword) => ({
        url: "user",
        method: "PUT",
        body: { password: newPassword },
      }),
      invalidatesTags: ["User"],
    }),
    updatePasswordOfUser: builder.mutation({
      query: ({ newPassword, userId,token }) => ({
        url: "user",
        method: "PUT",
        body: { password: newPassword, userId },
        headers: {
          Authorization: `Bearer ${token}`, // Correct
        }
        
      }),
    }),
  }),
});

export const {
  useUpdateCurrentUserPasswordMutation,
  useUpdatePasswordOfUserMutation,
} = userApi;
