
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const uploadApi = createApi({
  reducerPath: 'uploadApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://restaurant-be.workleisure.in/api', 
    prepareHeaders: (headers, { getState }) => {
      const authStr = window?.localStorage?.auth;
      if (authStr) {
        const authObj = JSON.parse(authStr);
        const token = authObj?.token; 
        if (token) {
          headers.set('authorization', `Bearer ${token}`);
        }
      }
      return headers;
    },
  }),
  tagTypes: ['Upload'],
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        
        return {
          url: '/upload',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['Upload'],
    }),
  }),
});

export const { useUploadFileMutation } = uploadApi;