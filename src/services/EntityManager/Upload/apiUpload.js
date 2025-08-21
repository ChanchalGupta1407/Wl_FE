import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth"; // your custom base query

export const uploadApi = createApi({
  reducerPath: "uploadApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Upload"],
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);

        return {
          url: "/upload",
          method: "POST",
          body: formData,
          headers: {
          },
        };
      },
      invalidatesTags: ["Upload"],
    }),
  }),
});

export const { useUploadFileMutation } = uploadApi;
