import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const uploadDocApi = createApi({
  reducerPath: "uploadDocApi",
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000/api', 
     prepareHeaders: (headers) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
}),

  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (fileData) => {
        const formData = new FormData();
        formData.append("file", fileData.file);
        formData.append("amenityId", fileData.amenityId); 

        return {
          url: "/upload-document",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response) => response.fileUrl, // return only fileUrl
    }),
  }),
});

export const { useUploadFileMutation } = uploadDocApi;
