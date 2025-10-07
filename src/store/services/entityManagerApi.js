import { api } from '@/store/services/api';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { transformResponse, handleApiError } from '@/utils/responseHelpers';

export const entityManagerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    uploadDocument: builder.mutation({
      query: ({ file, entityId, entityType, documentType }) => {
        const formData = new FormData();
        formData.append('file', file);

        if (entityType === 'amenity') {
          formData.append('amenityId', entityId);
        } else if (entityType === 'spaceType') {
          formData.append('spaceTypeId', entityId);
        } else if (entityType === 'gst') {
          formData.append('id', entityId);
        } else {
          formData.append('id', entityId);
        }

        if (documentType) {
          formData.append('type', documentType);
        }

        return {
          url: '/upload-document',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            ...response.data,
            fileUrl: response.data?.fileUrl,
            imageUrl: response.data?.imageUrl || response.data?.fileUrl,
            fileName: response.data?.fileName,
            fileType: response.data?.fileType,
            fileSize: response.data?.fileSize,
            entityType: response.data?.entityType,
            documentType: response.data?.documentType,
          };
        }
        throw new Error(response.message || 'Upload failed');
      },
      transformErrorResponse: (response) => {
        return handleApiError(response, 'Failed to upload document');
      },
      invalidatesTags: (result, error, { entityType }) => {
        const tags = ['UploadDoc'];
        if (entityType === 'amenity') tags.push('Amenity');
        if (entityType === 'spaceType') tags.push('SpaceType');
        if (entityType === 'gst') tags.push('GST');
        return tags;
      },
    }),
    uploadAmenityFile: builder.mutation({
      query: ({ file, amenityId }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('amenityId', amenityId);
        return {
          url: '/api/upload-document',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            ...response.data,
            fileUrl: response.data?.fileUrl,
            imageUrl: response.data?.imageUrl || response.data?.fileUrl,
          };
        }
        throw new Error(response.message || 'Failed to upload amenity file');
      },
      transformErrorResponse: (response) => {
        return handleApiError(response, 'Failed to upload amenity file');
      },
      invalidatesTags: ['UploadDoc', 'Amenity'],
    }),
    uploadSpaceTypeFile: builder.mutation({
      query: ({ file, spaceTypeId }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('spaceTypeId', spaceTypeId);
        return {
          url: '/api/upload-document',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            ...response.data,
            fileUrl: response.data?.fileUrl,
            imageUrl: response.data?.imageUrl || response.data?.fileUrl,
            fileName: response.data?.fileName,
          };
        }
        throw new Error(response.message || 'Failed to upload space type file');
      },
      transformErrorResponse: (response) => {
        return handleApiError(response, 'Failed to upload space type file');
      },
      invalidatesTags: ['UploadDoc', 'SpaceType'],
    }),
    uploadGSTFile: builder.mutation({
      query: ({ file, entityId }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('id', entityId);
        formData.append('type', 'gst_certificate');
        return {
          url: '/api/upload-document',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response) => {
        if (response.success) {
          return {
            ...response.data,
            fileUrl: response.data?.fileUrl,
            fileName: response.data?.fileName,
          };
        }
        throw new Error(response.message || 'Failed to upload GST file');
      },
      transformErrorResponse: (response) => {
        return handleApiError(response, 'Failed to upload GST file');
      },
      invalidatesTags: ['UploadDoc', 'GST'],
    }),
    getBookings: builder.query({
      query: ({ status, limit = 10, page = 1, userId } = {}) => ({
        url: `users/${userId}/bookings/all`,
        params: { ...(status && { status }), limit, page },
      }),
      providesTags: ['Booking'],
    }),
    getBookingById: builder.query({
      query: (bookingId) => `bookings/${bookingId}`,
      providesTags: (result, error, bookingId) => [{ type: 'Booking', id: bookingId }],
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
      providesTags: ['Booking'],
    }),
    getPrevBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/previous_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [{ type: 'Booking', id: `PREV_${userId}` }],
    }),
    getUpcomingBookings: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/upcoming_bookings/${userId}`,
        params: { page, limit },
      }),
      providesTags: (result, error, { userId }) => [{ type: 'Booking', id: `UPCOMING_${userId}` }],
    }),
    getDashBoardDataEntityManager: builder.query({
      query: () => '/dashboard/entity-manager',
    }),
    getEntitys: builder.query({
      query: () => 'entities',
      providesTags: ['ResProfile'],
    }),
    getEntityDetails: builder.query({
      query: ({ id, unverified = false }) => ({
        url: `/entity/${id}`,
        params: unverified ? { unverified: true } : {},
      }),
      providesTags: (result, error, { id }) => [{ type: 'Entity', id }],
    }),
    updateEntityDetails: builder.mutation({
      query: ({ entityID, body }) => {
        return {
          url: `entities/${entityID}/profile`,
          method: 'PUT',
          body,
        };
      },
      invalidatesTags: ['ResProfile'],
    }),
    addEntity: builder.mutation({
      query: (formData) => ({
        url: 'entities',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['ResProfile'],
    }),
    getEntityFeedback: builder.query({
      query: (id) => `entity/${id}/feedback`,
    }),
    getSubscriptionPlans: builder.query({
      query: (userType) => {
        const params = userType ? `?userType=${userType}` : '';
        return `/plans${params}`;
      },
      providesTags: ['SubscriptionPlan'],
    }),

    // New endpoint to get the user's active subscription status
    getSubscriptionStatus: builder.query({
      queryFn: async (authStatus, _queryApi, _extraOptions, baseQuery) => {
        if (!authStatus.isAuthenticated || !authStatus.token) {
          return { data: null }; // Skip the query if not authenticated
        }
        return baseQuery('/subscriptions/status');
      },
      providesTags: ['SubscriptionStatus'],
    }),

    // New mutation to create/purchase a subscription
    createSubscription: builder.mutation({
      query: ({ planId }) => ({
        url: '/subscriptions/subscribe',
        method: 'POST',
        body: { planId },
      }),
      invalidatesTags: ['SubscriptionStatus'],
    }),

    // New mutation to cancel a subscription
    cancelSubscription: builder.mutation({
      query: (subscriptionId) => ({
        url: `/subscriptions/${subscriptionId}/cancel`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SubscriptionStatus'],
    }),

    getTables: builder.query({
      query: () => 'tables',
      providesTags: ['Tables'],
    }),
    saveTables: builder.mutation({
      query: (tables) => ({
        url: 'tables',
        method: 'POST',
        body: { tables },
      }),
      invalidatesTags: ['Tables'],
    }),
    editTable: builder.mutation({
      query: ({ id, table_no, occupancy }) => ({
        url: `tables/${id}`,
        method: 'PUT',
        body: { table_no, occupancy },
      }),
      invalidatesTags: ['Tables'],
    }),
    deleteTable: builder.mutation({
      query: (id) => ({
        url: `tables/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tables'],
    }),
    getTablesForEntity: builder.query({
      query: (entityId) => ({
        url: '/tables',
        params: { entity_id: entityId },
      }),
      providesTags: ['Tables'],
    }),
    getAmenityMasterData: builder.query({
      query: () => 'masterdata?type=Amenity',
      providesTags: ['Amenities'],
    }),
    getSelectedAmenities: builder.query({
      query: (id) => `entities/${id}/amenities`,
    }),
    getSpaceMasterData: builder.query({
      query: () => 'masterdata?type=SpaceType',
      providesTags: ['Spaces'],
    }),
    getSelectedSpaces: builder.query({
      query: (id) => `entities/${id}/spacetypes`,
    }),
    // Menu Item Endpoints
    addMenuItem: builder.mutation({
      query: (menuItemData) => ({
        url: '/menu',
        method: 'POST',
        body: menuItemData,
      }),
      invalidatesTags: ['MenuItem'],
    }),
    getMenuItems: builder.query({
      query: () => '/menu',
      providesTags: ['MenuItem'],
    }),
    getMenuItemById: builder.query({
      query: (id) => `/menu/${id}`,
      providesTags: (result, error, id) => [
        {
          type: 'MenuItem',
          id,
        },
      ],
    }),
    deleteMenuItem: builder.mutation({
      query: (id) => ({
        url: `/menu/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuItem'],
    }),
    editMenuItem: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/menu/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [
        {
          type: 'MenuItem',
          id,
        },
      ],
    }),
    addRemoveAmenity: builder.mutation({
      query: ({ entityId, amenityId }) => ({
        url: `/entities/${entityId}/amenities/${amenityId}`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, { entityId }) => [
        { type: 'Entity', id: entityId },
        'Amenities',
      ],
    }),
    addRemoveSpaceType: builder.mutation({
      query: ({ entityId, spaceTypeId }) => ({
        url: `/entities/${entityId}/spacetypes/${spaceTypeId}`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, { entityId }) => [
        { type: 'Entity', id: entityId },
        'Spaces',
      ],
    }),
    getVerified: builder.mutation({
      query: (data) => ({
        url: '/entity-verification',
        method: 'POST',
        body: data,
      }),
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
  useGetPrevBookingsQuery,
  useGetUpcomingBookingsQuery,
  useGetDashBoardDataEntityManagerQuery,
  useGetEntitysQuery,
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
  useAddEntityMutation,
  useGetSubscriptionPlansQuery,
  useGetSubscriptionStatusQuery,
  useCreateSubscriptionMutation,
  useCancelSubscriptionMutation,
  useGetTablesQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
  useGetTablesForEntityQuery,
  useGetAmenityMasterDataQuery,
  useGetSelectedAmenitiesQuery,
  useGetSpaceMasterDataQuery,
  useGetSelectedSpacesQuery,
  useGetEntityFeedbackQuery,
  useAddMenuItemMutation,
  useGetMenuItemsQuery,
  useGetMenuItemByIdQuery,
  useDeleteMenuItemMutation,
  useEditMenuItemMutation,
  useAddRemoveAmenityMutation,
  useAddRemoveSpaceTypeMutation,
  useGetVerifiedMutation,
} = entityManagerApi;
