import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '@/utils/baseQueryWithAuth';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    'Brand',
    'Catalog',
    'Category',
    'Product',
    'Seller',
    'Amenities',
    'Spaces',
    'KeyHighlights',
    'UploadDoc',
    'Amenity',
    'SpaceType',
    'GST',
    'Booking',
    'ResProfile',
    'User',
    'referralTables',
    'MenuItem',
    'Plan',
  ],
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (fileData) => ({
        url: 'http://localhost:3000/api/upload', // Full URL here
        method: 'POST',
        body: fileData, // fileData should be a FormData object
        // No need to set Content-Type header for FormData, browser handles it
      }),
    }),
  }),
});

// Export the new hook
export const { useUploadFileMutation } = api;
