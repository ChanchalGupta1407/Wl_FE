import { api } from '@/store/services/api';

export const foodOrderApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Place a new food order
    placeOrder: builder.mutation({
      query: (orderData) => ({
        url: '/food-orders',
        method: 'POST',
        body: orderData,
      }),
      invalidatesTags: ['FoodOrder'],
    }),

    // Verify online payment for food order
    verifyFoodOrderPayment: builder.mutation({
      query: (verificationData) => ({
        url: '/food-orders/verify-payment',
        method: 'POST',
        body: verificationData,
      }),
      invalidatesTags: ['FoodOrder'],
    }),

    // Get current user's food orders
    getMyFoodOrders: builder.query({
      query: ({ status, page = 1, limit = 10 } = {}) => ({
        url: '/food-orders/my-orders',
        params: { ...(status && { status }), page, limit },
      }),
      providesTags: ['FoodOrder'],
    }),

    // Get a single food order by ID
    getFoodOrderById: builder.query({
      query: (id) => `/food-orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'FoodOrder', id }],
    }),

    // Cancel a food order
    cancelFoodOrder: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/food-orders/${id}/cancel`,
        method: 'PUT',
        body: { reason },
      }),
      invalidatesTags: ['FoodOrder'],
    }),

    // Claim refund for a rejected food order
    claimFoodOrderRefund: builder.mutation({
      query: ({ id, refundMode }) => ({
        url: `/food-orders/${id}/claim-refund`,
        method: 'POST',
        body: { refundMode },
      }),
      invalidatesTags: ['FoodOrder'],
    }),

    // ─── Entity Manager Endpoints ───────────────────────────────────────

    // Get all orders for an entity
    getEntityFoodOrders: builder.query({
      query: ({ entityId, status, page = 1, limit = 20 } = {}) => ({
        url: `/food-orders/entity/${entityId}`,
        params: { ...(status && { status }), page, limit },
      }),
      providesTags: ['FoodOrder'],
    }),

    // Update order status
    updateFoodOrderStatus: builder.mutation({
      query: ({ id, status, estimatedReadyTime }) => ({
        url: `/food-orders/${id}/status`,
        method: 'PUT',
        body: { status, ...(estimatedReadyTime && { estimatedReadyTime }) },
      }),
      invalidatesTags: ['FoodOrder'],
    }),

    // ─── Menu Endpoints (public) ────────────────────────────────────────

    // Get menu for an entity (customer-facing, grouped by category)
    getEntityMenu: builder.query({
      query: ({ entityId, foodType } = {}) => ({
        url: `/menu/entity/${entityId}`,
        params: { ...(foodType && { foodType }) },
      }),
      providesTags: (result, error, { entityId }) => [{ type: 'EntityMenu', id: entityId }],
    }),

    // Get buying categories list
    getBuyingCategories: builder.query({
      query: () => '/menu/categories',
      providesTags: ['MenuCategories'],
    }),

    // Upload menu file for AI extraction
    uploadAndExtractMenu: builder.mutation({
      query: (formData) => ({
        url: '/menu/upload-extract',
        method: 'POST',
        body: formData,
      }),
    }),

    // Bulk create menu items
    bulkCreateMenuItems: builder.mutation({
      query: (data) => ({
        url: '/menuitems/bulk',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['MenuItem'],
    }),

    // Toggle item availability
    toggleMenuItemAvailability: builder.mutation({
      query: (id) => ({
        url: `/menuitems/${id}/toggle-availability`,
        method: 'PATCH',
      }),
      invalidatesTags: ['MenuItem', 'EntityMenu'],
    }),

    // Update kitchen status (busy mode)
    updateKitchenStatus: builder.mutation({
      query: ({ entityId, status }) => ({
        url: `/entities/${entityId}/kitchen-status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: (result, error, { entityId }) => [
        { type: 'Entities', id: entityId },
        { type: 'EntityMenu', id: entityId },
        'FoodOrder',
      ],
    }),

    // ─── AI Categorization & Dedup ──────────────────────────────────────

    // AI-powered WL category suggestions
    aiCategorizeItems: builder.mutation({
      query: (data) => ({
        url: '/menuitems/ai-categorize',
        method: 'POST',
        body: data,
      }),
    }),

    // Bulk update buying categories
    bulkUpdateCategory: builder.mutation({
      query: (data) => ({
        url: '/menuitems/bulk-update-category',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['MenuItem'],
    }),

    // Check for duplicate items before bulk create
    checkMenuDuplicates: builder.mutation({
      query: (data) => ({
        url: '/menuitems/check-duplicates',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  usePlaceOrderMutation,
  useVerifyFoodOrderPaymentMutation,
  useGetMyFoodOrdersQuery,
  useGetFoodOrderByIdQuery,
  useCancelFoodOrderMutation,
  useClaimFoodOrderRefundMutation,
  useGetEntityFoodOrdersQuery,
  useUpdateFoodOrderStatusMutation,
  useGetEntityMenuQuery,
  useGetBuyingCategoriesQuery,
  useUploadAndExtractMenuMutation,
  useBulkCreateMenuItemsMutation,
  useToggleMenuItemAvailabilityMutation,
  useUpdateKitchenStatusMutation,
  useAiCategorizeItemsMutation,
  useBulkUpdateCategoryMutation,
  useCheckMenuDuplicatesMutation,
} = foodOrderApi;
