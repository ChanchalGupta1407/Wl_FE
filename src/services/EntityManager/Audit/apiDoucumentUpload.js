import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth"; 
export const uploadDocApi = createApi({
  reducerPath: "uploadDocApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["UploadDoc"],
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: ({ file, amenityId }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("amenityId", amenityId);

        return {
          url: "/upload-document",
          method: "POST",
          body: formData,
          headers: {
            
          },
        };
      },
      transformResponse: (response) => response.fileUrl, 
      invalidatesTags: ["UploadDoc"],
    }),
  }),
});

export const { useUploadFileMutation } = uploadDocApi;
