import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '@/utils/baseQueryWithAuth';

// Create a single, unified API slice
/**
 * Base RTK Query API slice for the application.
 * Defines the base URL, common tag types, and provides a foundation for other API services.
 */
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
  ], // Merged tag types
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (fileData) => ({
        url: 'https://winndobe.workleisure.in/upload', // Full URL here
        method: 'POST',
        body: fileData, // fileData should be a FormData object
        // No need to set Content-Type header for FormData, browser handles it
      }),
    }),
  }),
});

// Export the new hook
export const { useUploadFileMutation } = api;
