import { api } from '@/store/services/api';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { transformResponse, handleApiError } from '@/utils/responseHelpers';

export const entityManagerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getShiftTemplates: builder.query({
      query: (params) => ({
        url: 'shift-templates',
        params,
      }),
      providesTags: ['ShiftTemplate'],
    }),
    createShiftTemplate: builder.mutation({
      query: (body) => ({
        url: 'shift-templates',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ShiftTemplate'],
    }),
    uploadAmenityFile: builder.mutation({
      query: ({ file, amenityId }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('amenityId', amenityId);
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
        url: `users/${userId}/all`,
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
          url: `/bookings`,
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
    getEntities: builder.mutation({
      query: (body) => ({
        url: 'entities',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ResProfile'],
    }),
    getEntityDetails: builder.query({
      query: ({ id, unverified = false }) => ({
        url: `/entities/${id}`,
        params: unverified ? { unverified: true } : {},
      }),
      transformResponse: (response) => {
        if (response && response.data) {
          // Ensure pricePerHour is included with a default of 0 if not present
          if (response.data.pricePerHour === undefined) {
            response.data.pricePerHour = 0;
          }
        }
        return response;
      },
      providesTags: (result, error, { id }) => [{ type: 'Entity', id }],
    }),
    getEntityProfile: builder.query({
      query: (entityID) => `entities/${entityID}/profile`,
      providesTags: ['EntityDetails'],
    }),
    updateEntityDetails: builder.mutation({
      query: ({ entityID, body }) => {
        return {
          url: `entities/${entityID}/profile`,
          method: 'PUT',
          body,
        };
      },
      transformResponse: (response, meta, arg) => {
        if (response && response.data) {
          // Ensure pricePerHour is included in the response
          if (arg.body.pricePerHour !== undefined) {
            response.data.pricePerHour = arg.body.pricePerHour;
          }
          // Preserve venue rules fields if API omits them in the update response
          if (arg.body.venueTier !== undefined) {
            response.data.venueTier = arg.body.venueTier;
          }
          if (arg.body.isFoodOrderingMandatory !== undefined) {
            response.data.isFoodOrderingMandatory = arg.body.isFoodOrderingMandatory;
          }
          if (arg.body.minimumFoodSpend !== undefined) {
            response.data.minimumFoodSpend = arg.body.minimumFoodSpend;
          }
        }
        return response;
      },
      invalidatesTags: (result, error, { entityID }) => [
        'ResProfile',
        'EntityDetails',
        { type: 'Entity', id: entityID },
      ],
    }),
    addEntity: builder.mutation({
      query: (formData) => ({
        url: 'entity',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['ResProfile'],
    }),
    getEntityFeedback: builder.query({
      query: ({ id, search = '', filters = {} }) => {
        const params = new URLSearchParams();
        if (search) {
          params.append('search', search);
        }
        for (const key in filters) {
          if (filters[key]) {
            params.append(key, filters[key]);
          }
        }
        return `feedback/entity/${id}?${params.toString()}`;
      },
    }),
    getSubscriptionPlans: builder.query({
      query: (userType) => {
        const params = userType ? `?userType=${userType}` : '';
        return `/plans${params}`;
      },
      providesTags: ['SubscriptionPlan'],
    }),

    // New mutation to create/purchase a subscription
    createSubscription: builder.mutation({
      query: (body) => ({
        url: '/subscriptions/subscribe',
        method: 'POST',
        body,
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

    // New mutation to change a subscription
    changeSubscription: builder.mutation({
      query: ({ subscriptionId, ...body }) => ({
        url: `/subscriptions/${subscriptionId}/change`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['SubscriptionStatus'],
    }),

    getTables: builder.query({
      query: () => 'tables',
      providesTags: ['Tables'],
    }),
    saveTables: builder.mutation({
      query: ({ tables, entity_id }) => ({
        url: `/tables/${entity_id}`,
        method: 'POST',
        body: { tables },
      }),
      invalidatesTags: ['Tables'],
    }),
    editTable: builder.mutation({
      query: ({ id, ...updates }) => ({
        url: `tables/${id}`,
        method: 'PUT',
        body: Object.fromEntries(
          Object.entries(updates).filter(([, v]) => v !== undefined),
        ),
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
        url: `/tables/${entityId}`,
      }),
      providesTags: ['Tables'],
    }),
    getAvailableTables: builder.query({
      query: ({ entityId, date, startTime, endTime, excludeBookingId }) => ({
        url: `/entities/${entityId}/available-tables`,
        params: { date, startTime, endTime, excludeBookingId },
      }),
      providesTags: (result, error, { entityId }) => [
        { type: 'Tables', id: `AVAILABLE_${entityId}` },
      ],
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
        url: 'menuitems',
        method: 'POST',
        body: menuItemData,
      }),
      invalidatesTags: ['MenuItem'],
    }),
    getMenuItems: builder.query({
      query: () => 'menuitems',
      providesTags: ['MenuItem'],
    }),
    getMenuItemById: builder.query({
      query: (id) => `menuitems/${id}`,
      transformResponse: (response) => response.menuItem,
      providesTags: (result, error, id) => [
        {
          type: 'MenuItem',
          id,
        },
      ],
    }),
    deleteMenuItem: builder.mutation({
      query: (id) => ({
        url: `menuitems/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuItem'],
    }),
    bulkDeleteMenuItems: builder.mutation({
      query: (data) => ({
        url: 'menuitems/bulk-delete',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['MenuItem'],
    }),
    editMenuItem: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `menuitems/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => ['MenuItem', { type: 'MenuItem', id }],
    }),

    generateMenuItemDescription: builder.mutation({
      query: (body) => ({
        url: 'menu/generate-description',
        method: 'POST',
        body,
      }),
    }),
    generateMenuItemImage: builder.mutation({
      query: (body) => ({
        url: 'menu/generate-image',
        method: 'POST',
        body,
      }),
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
    uploadDocument: builder.mutation({
      query: ({ file }) => {
        const formData = new FormData();
        formData.append('file', file);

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
          };
        }
        throw new Error(response.message || 'Failed to upload document');
      },
      transformErrorResponse: (response) => {
        return handleApiError(response, 'Failed to upload document');
      },
      invalidatesTags: ['UploadDoc'], // Generic tag for any document upload
    }),
    updateBookingStatus: builder.mutation({
      query: ({ bookingId, status }) => ({
        url: `/admin/bookings/${bookingId}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Booking'], // Invalidate relevant caches
    }),

    // Onboarding Payment Endpoints
    createOnboardingPaymentOrder: builder.mutation({
      query: (entityId) => ({
        url: `/entity/${entityId}/onboarding-payment/create`,
        method: 'POST',
      }),
    }),
    verifyOnboardingPayment: builder.mutation({
      query: ({ entityId, ...body }) => ({
        url: `/entity/${entityId}/onboarding-payment/verify`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { entityId }) => [{ type: 'Entity', id: entityId }],
    }),
    waiveOnboardingPayment: builder.mutation({
      query: (entityId) => ({
        url: `/admin/entity/${entityId}/onboarding-payment/waive`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, entityId) => [{ type: 'Entity', id: entityId }],
    }),
    updateOnboardingFee: builder.mutation({
      query: ({ entityId, amount }) => ({
        url: `/admin/entity/${entityId}/onboarding-fee`,
        method: 'PUT',
        body: { amount },
      }),
      invalidatesTags: (result, error, { entityId }) => [{ type: 'Entity', id: entityId }],
    }),
    generateOnboardingPaymentLink: builder.mutation({
      query: (entityId) => ({
        url: `/entity/${entityId}/onboarding-payment/link`,
        method: 'POST',
      }),
    }),

    getOnboardingPaymentDetailsViaToken: builder.query({
      query: (token) => `/pay-onboarding/details?token=${token}`,
    }),
    createOnboardingOrderViaToken: builder.mutation({
      query: (body) => ({
        url: `/pay-onboarding/order`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SubscriptionStatus', 'EntityDetails', 'ResProfile'],
    }),
    verifyOnboardingPaymentViaToken: builder.mutation({
      query: (data) => ({
        url: `/pay-onboarding/verify`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['SubscriptionStatus', 'EntityDetails', 'ResProfile'],
    }),

    generateEntityQRCode: builder.query({
      query: (entityId) => `/entities/${entityId}/qrcode`,
    }),
    downloadEntityQRCode: builder.mutation({
      query: (entityId) => ({
        url: `/entities/${entityId}/qrcode/download`,
        method: 'GET',
        cache: 'no-cache',
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

export const {
  useUploadAmenityFileMutation,
  useUploadSpaceTypeFileMutation,
  useUploadGSTFileMutation,
  useUploadDocumentMutation,
  useGetBookingsQuery,
  useGetBookingByIdQuery,
  useFilterByDateForEntityQuery,
  useGetPrevBookingsQuery,
  useGetUpcomingBookingsQuery,
  useGetDashBoardDataEntityManagerQuery,
  useGetEntitysQuery,
  useGetEntityDetailsQuery,
  useGetEntityProfileQuery,
  useUpdateEntityDetailsMutation,
  useAddEntityMutation,
  useGetSubscriptionPlansQuery,

  useCreateSubscriptionMutation,
  useCancelSubscriptionMutation,
  useChangeSubscriptionMutation,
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
  useBulkDeleteMenuItemsMutation,
  useEditMenuItemMutation,
  useGenerateMenuItemDescriptionMutation,
  useGenerateMenuItemImageMutation,
  useAddRemoveAmenityMutation,
  useAddRemoveSpaceTypeMutation,
  useGetVerifiedMutation,
  useUpdateBookingStatusMutation,
  useCreateOnboardingPaymentOrderMutation,
  useVerifyOnboardingPaymentMutation,
  useWaiveOnboardingPaymentMutation,
  useUpdateOnboardingFeeMutation,
  useGenerateOnboardingPaymentLinkMutation,
  useGetOnboardingPaymentDetailsViaTokenQuery,
  useCreateOnboardingOrderViaTokenMutation,
  useVerifyOnboardingPaymentViaTokenMutation,
  useGenerateEntityQRCodeQuery,
  useDownloadEntityQRCodeMutation, // Export the new hook
  useGetAvailableTablesQuery,
  useGetShiftTemplatesQuery,
  useCreateShiftTemplateMutation,
} = entityManagerApi;
