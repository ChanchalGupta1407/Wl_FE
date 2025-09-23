import { api } from '@/services/api';

export const entityManagerApi = api.injectEndpoints({
  endpoints: (builder) => ({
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
    getBookings: builder.query({
      query: ({ status, limit = 10, page = 1 } = {}) => ({
        url: `/`,
        params: { ...(status && { status }), limit, page },
      }),
      providesTags: ["Booking"],
    }),
    getBookingById: builder.query({
      query: (bookingId) => `bookings/${bookingId}`,
      providesTags: (result, error, bookingId) => [
        { type: "Booking", id: bookingId }
      ],
    }),
    filterByDateForEntity: builder.query({
      query: ({ booking_start_date, booking_end_date, fromTime, toTime, status }) => {
        const params = {};
        if (booking_start_date) {
          const dateOnly = booking_start_date.split('T')[0];
          params.booking_start_date = dateOnly;
        }
        if (booking_end_date) {
          const dateOnly = booking_end_date.split('T')[0];
          params.booking_end_date = dateOnly;
        }

        if (fromTime) {
          params.fromTime = fromTime;
        }

        if (toTime) {
          params.toTime = toTime;
        }

        if (status) {
          params.status = status;
        }

        return {
          url: `/filter`,
          params,
        };
      },
      providesTags: ["Booking"],
    }),
    getBookingsByUser: builder.query({
      query: (userId) => `bookings/user/${userId}`,
      providesTags: (result, error, userId) => [
        { type: "Booking", id: `USER_${userId}` }
      ],
    }),
    getPrevBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/previous_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [
        { type: "Booking", id: `PREV_${userId}` }
      ],
    }),
    getUpcomingBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/upcoming_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [
        { type: "Booking", id: `UPCOMING_${userId}` }
      ],
    }),
    getDashBoardDataEntityManager: builder.query({
      query: () => '/dashboard',
    }),
    getEntitys: builder.query({
      query: () => "entities",
      providesTags:['ResProfile'],
    }),
    getEntityDetails: builder.query({
      query: (id) => `entity/${id}`,
    }),
    updateEntityDetails: builder.mutation({
      query: ( {entityID, body} ) => {
        return {
          url: `profile/${entityID}`,
          method: "PUT",
          body
        };
      },
      invalidatesTags:['ResProfile'],
    }),
    addEntity: builder.mutation({
      query: (formData) => ({
        url: "entities",
        method: "POST",
        body: formData,
      }),
      invalidatesTags:['ResProfile']
    }),
    getEntityFeedback: builder.query({
    query: (id) => `entity/${id}/feedback`,
    }),
    getSubscriptionDetails: builder.query({
      query: () => '/subscriptions/my',
    }),
    getSubscriptionPlans: builder.query({
      query: () => '/subscriptions/plans',
    }),
    getTables: builder.query({
      query: () => 'entity/tables',
    }),
    saveTables: builder.mutation({
      query: (tables) => ({
        url: 'entity/tables',
        method: 'POST',
        body: { tables },
      }),
    }),
    editTable: builder.mutation({
      query: ({ id, table_no, occupancy }) => ({
        url: `entity/table/${id}`,
        method: 'PUT',
        body: { table_no, occupancy },
      }),
    }),
    deleteTable: builder.mutation({
      query: (id) => ({
        url: `entity/table/${id}`,
        method: 'DELETE',
      }),
    }),
    getTablesForEntity: builder.query({
      query: () => "/entity/tables",
    }),
    getAmenityMasterData: builder.query({
      query: () => "amenities",
      providesTags: ['Amenities'],
    }),
    getSelectedAmenities: builder.query({
      query: (id) => `entities/${id}/amenities`,
    }),
    getSpaceMasterData: builder.query({
      query: () => "spacetypes",
      providesTags: ['Spaces'],
    }),
    getSelectedSpaces: builder.query({
      query: (id) => `entities/${id}/spacetypes`,
    }),
  }),
});

export const {
  useUploadDocumentMutation,
  useUploadAmenityFileMutation,
  useUploadSpaceTypeFileMutation,
  useUploadGSTFileMutation,
  useGetBookingsQuery,
  useGetBookingByIdQuery,
  useFilterByDateForEntityQuery,
  useGetBookingsByUserQuery,
  useGetPrevBookingsQuery,
  useGetUpcomingBookingsQuery,
  useGetDashBoardDataEntityManagerQuery,
  useGetEntitysQuery,
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
  useAddEntityMutation,
  useGetSubscriptionDetailsQuery,
  useGetSubscriptionPlansQuery,
  useGetTablesQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
  useGetTablesForEntityQuery,
  useGetAmenityMasterDataQuery,
  useGetSelectedAmenitiesQuery,
  useGetSpaceMasterDataQuery,
  useGetSelectedSpacesQuery,
  useGetEntityFeedbackQuery
} = entityManagerApi;
