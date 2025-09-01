import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth"; 

export const uploadDocApi = createApi({
  reducerPath: "uploadDocApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["UploadDoc", "Amenity", "SpaceType", "GST"],
  endpoints: (builder) => ({
    // Single unified upload mutation
    uploadDocument: builder.mutation({
      query: ({ file, entityId, entityType, documentType }) => {
        const formData = new FormData();
        formData.append("file", file);




        if (entityType === 'amenity') {
          formData.append("amenityId", entityId); 
        } else if (entityType === 'spaceType') {
          formData.append("spaceTypeId", entityId);
        } else if (entityType === 'gst') {
          formData.append("id", entityId); 
        } else {
          formData.append("id", entityId);
        }
        
        if (documentType) {
          formData.append("type", documentType);
        }
        
        return {
          url: "/upload-document",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            fileUrl: response.fileUrl,
            imageUrl: response.data?.imageUrl || response.fileUrl,
            fileName: response.fileName,
            fileType: response.fileType,
            fileSize: response.fileSize,
            entityType: response.data?.entityType,
            documentType: response.data?.documentType,
            ...response.data
          };
        }
        throw new Error(response.message || "Upload failed");
      },
      transformErrorResponse: (response) => {
        return {
          status: response.status,
          message: response.data?.message || "Upload failed"
        };
      },
      invalidatesTags: (result, error, { entityType }) => {
        const tags = ["UploadDoc"];
        if (entityType === 'amenity') tags.push("Amenity");
        if (entityType === 'spaceType') tags.push("SpaceType");
        if (entityType === 'gst') tags.push("GST");
        return tags;
      },
    }),




    uploadAmenityFile: builder.mutation({
      query: ({ file, amenityId }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("amenityId", amenityId);
        return {
          url: "/upload-document",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            fileUrl: response.fileUrl,
            imageUrl: response.data?.imageUrl || response.fileUrl,
            ...response.data
          };
        }
        throw new Error(response.message || "Upload failed");
      },
      invalidatesTags: ["UploadDoc", "Amenity"],
    }),
    
    uploadSpaceTypeFile: builder.mutation({
      query: ({ file, spaceTypeId }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("spaceTypeId", spaceTypeId); 
        return {
          url: "/upload-document",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            fileUrl: response.fileUrl,
            imageUrl: response.data?.imageUrl || response.fileUrl,
            fileName: response.fileName,
            ...response.data
          };
        }
        throw new Error(response.message || "Upload failed");
      },
      invalidatesTags: ["UploadDoc", "SpaceType"],
    }),

    uploadGSTFile: builder.mutation({
      query: ({ file, entityId }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("id", entityId); 
        formData.append("type", "gst_certificate");
        return {
          url: "/upload-document",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            fileUrl: response.fileUrl,
            fileName: response.fileName,
            ...response.data
          };
        }
        throw new Error(response.message || "Upload failed");
      },
      invalidatesTags: ["UploadDoc", "GST"],
    }),
  }),
});

export const { 
  useUploadDocumentMutation,
  useUploadAmenityFileMutation, 
  useUploadSpaceTypeFileMutation,
  useUploadGSTFileMutation,
} = uploadDocApi;