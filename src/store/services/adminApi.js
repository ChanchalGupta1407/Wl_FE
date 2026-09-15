import { api } from '@/store/services/api';

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashBoardDataAdmin: builder.query({
      query: ({ forceRefresh = false } = {}) =>
        forceRefresh ? '/dashboard/admin?forceRefresh=true' : '/dashboard/admin',
      providesTags: ['AdminDashboard'],
    }),
    getVisitorsByDate: builder.query({
      query: ({ startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/dashboard/visitors-by-date?${params.toString()}`;
      },
    }),
    getEntityGrowth: builder.query({
      query: ({ startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/dashboard/entity-growth?${params.toString()}`;
      },
    }),
    getActiveDeactiveEntities: builder.query({
      query: () => '/admin/dashboard/active-deactive-entities',
    }),
    getBookingsByTime: builder.query({
      query: ({ startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/dashboard/bookings-by-time?${params.toString()}`;
      },
    }),
    getEntity: builder.query({
      query: ({
        page = 1,
        limit = 10,
        fromDate,
        toDate,
        entity_name,
        status,
        activity_status,
        audit_status,
        includeDeleted,
        onlyDeleted,
      } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
        });

        if (fromDate) params.append('fromDate', fromDate);
        if (toDate) params.append('toDate', toDate);
        if (entity_name) params.append('entity_name', entity_name);
        if (status) params.append('status', status);
        if (activity_status) params.append('activity_status', activity_status);
        if (audit_status) params.append('audit_status', audit_status);
        if (includeDeleted) params.append('includeDeleted', includeDeleted);
        if (onlyDeleted) params.append('onlyDeleted', onlyDeleted);

        return `/admin/entities?${params.toString()}`;
      },
      providesTags: ['Entities'],
    }),
    getAdminAmenityMasterData: builder.query({
      query: () => 'masterdata?type=Amenity',
      providesTags: ['Amenities'],
    }),
    getAdminSpaceMasterData: builder.query({
      query: () => 'masterdata?type=SpaceType',
      providesTags: ['Spaces'],
    }),
    getAdminHighlights: builder.query({
      query: (adminId) => `admin/${adminId}/highlights`,
      providesTags: ['KeyHighlights'],
    }),
    addAdminHighlight: builder.mutation({
      query: (highlightData) => ({
        url: 'admin/highlights',
        method: 'POST',
        body: highlightData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    getEntityHighlights: builder.query({
      query: (entityId) => `entity/${entityId}/highlights`,
      providesTags: ['KeyHighlights'],
    }),
    getEntityOwnHighlights: builder.query({
      query: (entityId) => `entity/${entityId}/own-highlights`,
      providesTags: ['KeyHighlights'],
    }),
    selectAdminHighlight: builder.mutation({
      query: (selectionData) => ({
        url: 'entity/select-highlight',
        method: 'POST',
        body: selectionData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    unselectAdminHighlight: builder.mutation({
      query: (unselectionData) => ({
        url: 'entity/unselect-highlight',
        method: 'POST',
        body: unselectionData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    updateHighlight: builder.mutation({
      query: ({ id, ...updateData }) => ({
        url: `highlights/${id}`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    addCustomHighlight: builder.mutation({
      query: ({ entityId, highlightData }) => ({
        url: `entities/${entityId}/profile`,
        method: 'PUT',
        body: highlightData,
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    deleteHighlight: builder.mutation({
      query: ({ entityId, highlightId }) => ({
        url: `highlights/${entityId}/${highlightId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['KeyHighlights'],
    }),
    getAllUsers: builder.query({
      query: ({ page = 1, limit = 10, role, search, status, includeDeleted, onlyDeleted } = {}) => {
        const params = new URLSearchParams({ page, limit });

        if (role) params.append('role', role);
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (includeDeleted) params.append('includeDeleted', includeDeleted);
        if (onlyDeleted) params.append('onlyDeleted', onlyDeleted);

        return `/admin/users?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [...result.data.map(({ id }) => ({ type: 'User', id })), { type: 'Users', id: 'LIST' }]
          : [{ type: 'Users', id: 'LIST' }],
    }),

    // --- Campaign Endpoints ---
    getAdminCampaigns: builder.query({
      query: (params) => ({
        url: '/admin/email-campaigns',
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...(result?.data?.map((c) => ({ type: 'Campaigns', id: c._id })) || []),
              { type: 'Campaigns', id: 'LIST' },
            ]
          : [{ type: 'Campaigns', id: 'LIST' }],
    }),
    createAdminCampaign: builder.mutation({
      query: (body) => ({
        url: '/admin/email-campaigns',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Campaigns', id: 'LIST' }],
    }),
    sendAdminCampaign: builder.mutation({
      query: (campaignId) => ({
        url: `/admin/email-campaigns/${campaignId}/send`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, campaignId) => [
        { type: 'Campaigns', id: campaignId },
        { type: 'Campaigns', id: 'LIST' },
      ],
    }),
    getCampaignAudienceEstimate: builder.mutation({
      query: (audienceFilter) => ({
        url: '/admin/email-campaigns/audience-estimate',
        method: 'POST',
        body: { audienceFilter },
      }),
    }),
    getCampaignAudiencePreview: builder.mutation({
      query: ({ audienceFilter, page = 1, limit = 20 }) => ({
        url: `/admin/email-campaigns/audience-preview?page=${page}&limit=${limit}`,
        method: 'POST',
        body: { audienceFilter },
      }),
    }),
    getAdminServiceLocations: builder.query({
      query: () => '/service-locations/all',
      providesTags: ['ServiceLocations'],
    }),
    deleteAdminCampaign: builder.mutation({
      query: (campaignId) => ({
        url: `/admin/email-campaigns/${campaignId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Campaigns', id: 'LIST' }],
    }),

    updateAdminUser: builder.mutation({
      query: ({ userId, ...data }) => ({
        url: `/admin/users/${userId}`,
        method: 'PUT',
        body: { userId, ...data },
      }),
      invalidatesTags: (result, error, { userId }) => [
        'Users',
        { type: 'User', id: userId },
      ],
    }),
    blockUser: builder.mutation({
      query: ({ userId, isBlocked }) => ({
        url: `/admin/users/${userId}/block`,
        method: 'PUT',
        body: { isBlocked },
      }),
      invalidatesTags: (result, error, { userId }) => ['Users', { type: 'User', id: userId }],
    }),
    changeUserRole: builder.mutation({
      query: ({ userId, role }) => ({
        url: `/admin/users/${userId}/role`,
        method: 'PUT',
        body: { role },
      }),
      invalidatesTags: (result, error, { userId }) => ['Users', { type: 'User', id: userId }],
    }),
    deleteUser: builder.mutation({
      query: (userId) => ({
        url: `/admin/users/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, userId) => ['Users', { type: 'User', id: userId }],
    }),
    restoreUser: builder.mutation({
      query: (userId) => ({
        url: `/admin/users/${userId}/restore`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, userId) => ['Users', { type: 'User', id: userId }],
    }),
    generateMagicLink: builder.mutation({
      query: (userId) => ({
        url: `/admin/users/${userId}/magic-link`,
        method: 'POST',
      }),
    }),

    approveRejectEntity: builder.mutation({
      query: ({ entityId, status }) => ({
        url: `/admin/entity/status/${entityId}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Entities'],
    }),
    deleteEntity: builder.mutation({
      query: (entityId) => ({
        url: `/admin/entity/${entityId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Entities'],
    }),
    restoreEntity: builder.mutation({
      query: (entityId) => ({
        url: `/admin/entity/${entityId}/restore`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Entities'],
    }),
    getAllBookings: builder.query({
      query: ({ page = 1, limit = 10, search, status, startDate, endDate }) => {
        const params = new URLSearchParams({
          page,
          limit,
        });
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/bookings?${params.toString()}`;
      },
      providesTags: ['Bookings'],
    }),
    updateBookingStatus: builder.mutation({
      query: ({ bookingId, status }) => ({
        url: `/admin/bookings/${bookingId}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Bookings'],
    }),
    deleteBooking: builder.mutation({
      query: (bookingId) => ({
        url: `/admin/bookings/${bookingId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Bookings'],
    }),
    getMasterData: builder.query({
      query: (type) => `/masterdata?type=${type}`,
      providesTags: (result, error, type) => [{ type: 'MasterData', id: type }],
    }),
    getAllMasterData: builder.query({
      query: () => '/masterdata',
      providesTags: ['MasterData'],
    }),
    createMasterData: builder.mutation({
      query: (data) => ({
        url: '/masterdata',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { type }) => [{ type: 'MasterData', id: type }],
    }),
    updateMasterData: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/masterdata/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { type }) => [{ type: 'MasterData', id: type }],
    }),
    deleteMasterData: builder.mutation({
      query: (id) => ({
        url: `/masterdata/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, _id) => ['MasterData'],
    }),
    getReferrals: builder.query({
      query: ({ referrerId, status, fromDate, toDate, entity_name } = {}) => {
        const params = new URLSearchParams();
        if (referrerId) params.append('referrerId', referrerId);
        if (status) params.append('status', status);
        if (fromDate) params.append('fromDate', fromDate);
        if (toDate) params.append('toDate', toDate);
        if (entity_name) params.append('entity_name', entity_name);
        return `/referral?${params.toString()}`;
      },
      providesTags: ['Referrals'],
    }),
    updateReferralStatus: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/referral/${id}/status`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Referrals'],
    }),
    deleteReferral: builder.mutation({
      query: (id) => ({
        url: `/referral/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Referrals'],
    }),
    getVisitorAnalytics: builder.query({
      query: ({ country, days }) => {
        const params = new URLSearchParams();
        if (country) params.append('country', country);
        if (days) params.append('days', days);
        return `/visitors/analytics?${params.toString()}`;
      },
    }),
    getMasterDataByEntity: builder.query({
      query: ({ entityId, type }) => `/masterdata/entity/${entityId}?type=${type}`,
    }),
    getPendingAudits: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
        });
        return `/admin/audits?${params.toString()}`;
      },
      providesTags: ['Audit'],
    }),
    getEntityAuditById: builder.query({
      query: (entityId) => `/admin/audits/${entityId}`,
      providesTags: (result, error, entityId) => [
        {
          type: 'Audit',
          id: entityId,
        },
      ],
    }),
    approveAmenityAudit: builder.mutation({
      query: ({ entityId, amenityId }) => ({
        url: `/admin/audits/amenity/${entityId}/${amenityId}/approve`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, { entityId }) => [
        {
          type: 'Audit',
          id: entityId,
        },
        'Audit',
      ],
    }),
    rejectAmenityAudit: builder.mutation({
      query: ({ entityId, amenityId, rejectionReason }) => ({
        url: `/admin/audits/amenity/${entityId}/${amenityId}/reject`,
        method: 'PUT',
        body: { rejectionReason },
      }),
      invalidatesTags: (result, error, { entityId }) => [
        {
          type: 'Audit',
          id: entityId,
        },
        'Audit',
      ],
    }),
    approveSpaceTypeAudit: builder.mutation({
      query: ({ entityId, spacetypeId }) => ({
        url: `/admin/audits/spacetype/${entityId}/${spacetypeId}/approve`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, { entityId }) => [
        {
          type: 'Audit',
          id: entityId,
        },
        'Audit',
      ],
    }),
    rejectSpaceTypeAudit: builder.mutation({
      query: ({ entityId, spacetypeId, rejectionReason }) => ({
        url: `/admin/audits/spacetype/${entityId}/${spacetypeId}/reject`,
        method: 'PUT',
        body: { rejectionReason },
      }),
      invalidatesTags: (result, error, { entityId }) => [
        {
          type: 'Audit',
          id: entityId,
        },
        'Audit',
      ],
    }),
    approveGstAudit: builder.mutation({
      query: (entityId) => ({
        url: `/admin/audits/gst/${entityId}/approve`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, entityId) => [
        {
          type: 'Audit',
          id: entityId,
        },
        'Audit',
      ],
    }),
    rejectGstAudit: builder.mutation({
      query: ({ entityId, rejectionReason }) => ({
        url: `/admin/audits/gst/${entityId}/reject`,
        method: 'PUT',
        body: { rejectionReason },
      }),
      invalidatesTags: (result, error, entityId) => [
        {
          type: 'Audit',
          id: entityId,
        },
        'Audit',
      ],
    }),
    sendNotificationToUser: builder.mutation({
      query: (body) => ({
        url: '/admin/notifications/send-to-user',
        method: 'POST',
        body,
      }),
    }),
    sendNotificationToAllProfessionals: builder.mutation({
      query: (body) => ({
        url: '/admin/notifications/send-to-all-professionals',
        method: 'POST',
        body,
      }),
    }),
    getAllAdminSubscriptions: builder.query({
      query: ({ page = 1, limit = 10, status, subscriberType, planId, sortBy, sortOrder }) => ({
        url: '/admin/subscriptions',
        params: {
          page,
          limit,
          status,
          subscriberType,
          planId,
          sortBy,
          sortOrder,
        },
      }),
      providesTags: ['AdminSubscriptions'],
    }),

    getAdminSubscriptionById: builder.query({
      query: (subscriptionId) => ({
        url: `/admin/subscriptions/${subscriptionId}`,
      }),
    }),

    // Support Ticket Management
    getAdminSupportTickets: builder.query({
      query: ({ page = 1, limit = 10, status, priority, category, search } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        if (priority) params.append('priority', priority);
        if (category) params.append('category', category);
        if (search) params.append('search', search);
        return `/admin/support-tickets?${params.toString()}`;
      },
      providesTags: ['SupportTickets'],
    }),

    getAdminSupportTicketById: builder.query({
      query: (ticketId) => `/admin/support-tickets/${ticketId}`,
      providesTags: (result, error, ticketId) => [{ type: 'SupportTickets', id: ticketId }],
    }),

    updateSupportTicketStatus: builder.mutation({
      query: ({ ticketId, status }) => ({
        url: `/admin/support-tickets/${ticketId}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['SupportTickets'],
    }),

    respondToSupportTicket: builder.mutation({
      query: ({ ticketId, adminResponse, status }) => ({
        url: `/admin/support-tickets/${ticketId}/respond`,
        method: 'PUT',
        body: { adminResponse, status },
      }),
      invalidatesTags: ['SupportTickets'],
    }),

    // Agenda Management
    getAgendaJobs: builder.query({
      query: (params) => ({
        url: '/agenda/jobs',
        params,
      }),
      providesTags: ['AgendaJobs'],
    }),
    getAgendaStats: builder.query({
      query: () => '/agenda/stats',
      providesTags: ['AgendaJobs'],
    }),
    triggerAgendaJob: builder.mutation({
      query: ({ jobName, data }) => ({
        url: '/agenda/trigger',
        method: 'POST',
        body: { jobName, data },
      }),
      invalidatesTags: ['AgendaJobs'],
    }),
    cancelAgendaJob: builder.mutation({
      query: ({ jobId }) => ({
        url: '/agenda/cancel',
        method: 'POST',
        body: { jobId },
      }),
      invalidatesTags: ['AgendaJobs'],
    }),
    toggleAgendaJob: builder.mutation({
      query: ({ jobId, disable }) => ({
        url: '/agenda/toggle',
        method: 'POST',
        body: { jobId, disable },
      }),
      invalidatesTags: ['AgendaJobs'],
    }),

    // Transaction Management
    getAdminPaymentTransactions: builder.query({
      query: ({ page = 1, limit = 20, status, type, userId, startDate, endDate, search } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        if (type) params.append('type', type);
        if (userId) params.append('userId', userId);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (search) params.append('search', search);
        return `/admin/transactions/payments?${params.toString()}`;
      },
      providesTags: ['PaymentTransactions'],
    }),
    getAdminWalletTransactions: builder.query({
      query: ({
        page = 1,
        limit = 20,
        status,
        type,
        entityId,
        startDate,
        endDate,
        search,
      } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        if (type) params.append('type', type);
        if (entityId) params.append('entityId', entityId);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (search) params.append('search', search);
        return `/admin/transactions/wallet?${params.toString()}`;
      },
      providesTags: ['WalletTransactions'],
    }),
    issueAdminRefund: builder.mutation({
      query: ({ transactionId, reason }) => ({
        url: `/admin/transactions/payments/${transactionId}/refund`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['PaymentTransactions'],
    }),
    getTransactionStats: builder.query({
      query: () => '/admin/transactions/stats',
    }),
    invalidateGlobalCache: builder.mutation({
      query: () => ({
        url: '/admin/cache/invalidate',
        method: 'POST',
      }),
      invalidatesTags: ['Entities', 'Amenities', 'Spaces', 'MasterData', 'Bookings', 'AdminDashboard', 'AgendaJobs'],
    }),
    getWebVitalsSummary: builder.query({
      query: ({ startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/performance/web-vitals/summary?${params.toString()}`;
      },
      providesTags: ['WebVitals'],
    }),
    getWorstPerformingPaths: builder.query({
      query: ({ startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/performance/web-vitals/paths?${params.toString()}`;
      },
      providesTags: ['WebVitals'],
    }),
    getCriticalPathsPerformance: builder.query({
      query: ({ startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/performance/web-vitals/critical-paths?${params.toString()}`;
      },
      providesTags: ['WebVitals'],
    }),
    getRawWebVitals: builder.query({
      query: ({ startDate, endDate, page = 1, limit = 50 } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/performance/web-vitals/raw?${params.toString()}`;
      },
      providesTags: ['WebVitals'],
    }),
    getPerformanceConfig: builder.query({
      query: () => '/admin/performance/config',
      providesTags: ['PerformanceConfig'],
    }),
    updatePerformanceConfig: builder.mutation({
      query: (data) => ({
        url: '/admin/performance/config',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['PerformanceConfig'],
    }),
    deleteRawMetric: builder.mutation({
      query: (id) => ({
        url: `/admin/performance/web-vitals/raw/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['WebVitals'],
    }),
    clearMetrics: builder.mutation({
      query: (body) => ({
        url: '/admin/performance/web-vitals/clear',
        method: 'DELETE',
        body,
      }),
      invalidatesTags: ['WebVitals'],
    }),

    // Credits Ledger: aggregate credit balances across all users
    getAdminCreditsSummary: builder.query({
      query: ({ page = 1, limit = 20, search, role, userId, sortBy, sortOrder } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        if (role) params.append('role', role);
        if (userId) params.append('userId', userId);
        if (sortBy) params.append('sortBy', sortBy);
        if (sortOrder) params.append('sortOrder', sortOrder);
        return `/admin/transactions/credits?${params.toString()}`;
      },
      providesTags: ['CreditLedger'],
    }),

    // Per-user credit detail drill-down
    getAdminUserCreditDetail: builder.query({
      query: (userId) => `/admin/transactions/credits/${userId}`,
      providesTags: (result, error, userId) => [{ type: 'CreditLedger', id: userId }],
    }),

    // Admin Networking Hub
    getAdminConnections: builder.query({
      query: ({ page = 1, limit = 20, status, search } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        if (search) params.append('search', search);
        return `/admin/networking/connections?${params.toString()}`;
      },
      providesTags: ['AdminConnections'],
    }),
    severAdminConnection: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/admin/networking/connections/${id}/sever`,
        method: 'PUT',
        body: { reason },
      }),
      invalidatesTags: ['AdminConnections'],
    }),
    getAdminConversations: builder.query({
      query: ({ page = 1, limit = 20 } = {}) => `/admin/networking/conversations?page=${page}&limit=${limit}`,
      providesTags: ['AdminConversations'],
    }),
    getAdminConversationMessages: builder.query({
      query: ({ id, page = 1, limit = 50 }) => `/admin/networking/conversations/${id}/messages?page=${page}&limit=${limit}`,
      providesTags: (result, error, { id }) => [{ type: 'AdminMessages', id }],
    }),
    deleteAdminMessage: builder.mutation({
      query: (id) => ({
        url: `/admin/networking/messages/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminMessages'],
    }),
    getAdminCommunityPosts: builder.query({
      query: ({ page = 1, limit = 20 } = {}) => `/admin/networking/community-posts?page=${page}&limit=${limit}`,
      providesTags: ['AdminCommunityPosts'],
    }),
    deleteAdminCommunityPost: builder.mutation({
      query: (id) => ({
        url: `/admin/networking/community-posts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminCommunityPosts'],
    }),

    // ─── Commission Rules Engine ────────────────────────────────────────────
    getCommissionRules: builder.query({
      query: ({ ruleType, systemType, venueTier, entityId, isActive } = {}) => {
        const params = new URLSearchParams();
        if (ruleType) params.append('ruleType', ruleType);
        if (systemType) params.append('systemType', systemType);
        if (venueTier) params.append('venueTier', venueTier);
        if (entityId) params.append('entityId', entityId);
        if (isActive !== undefined) params.append('isActive', isActive);
        return `/admin/commission-rules?${params.toString()}`;
      },
      providesTags: ['CommissionRules'],
    }),
    getCommissionRuleById: builder.query({
      query: (id) => `/admin/commission-rules/${id}`,
      providesTags: (result, error, id) => [{ type: 'CommissionRules', id }],
    }),
    createCommissionRule: builder.mutation({
      query: (body) => ({
        url: '/admin/commission-rules',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CommissionRules'],
    }),
    updateCommissionRule: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/admin/commission-rules/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => ['CommissionRules', { type: 'CommissionRules', id }],
    }),
    deactivateCommissionRule: builder.mutation({
      query: (id) => ({
        url: `/admin/commission-rules/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CommissionRules'],
    }),
    simulateCommissionRule: builder.mutation({
      query: (body) => ({
        url: '/admin/commission-rules/simulate',
        method: 'POST',
        body,
      }),
    }),
    getPlatformRevenue: builder.query({
      query: ({ entityId, sourceType, isSubsidyPayment, startDate, endDate, page = 1, limit = 50 } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (entityId) params.append('entityId', entityId);
        if (sourceType) params.append('sourceType', sourceType);
        if (isSubsidyPayment !== undefined) params.append('isSubsidyPayment', isSubsidyPayment);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/platform-revenue?${params.toString()}`;
      },
      providesTags: ['PlatformRevenue'],
    }),
    // ────────────────────────────────────────────────────────────────────────
  }),
});

export const {
  useGetPendingAuditsQuery,
  useGetDashBoardDataAdminQuery,
  useGetVisitorsByDateQuery,
  useGetEntityGrowthQuery,
  useGetActiveDeactiveEntitiesQuery,
  useGetBookingsByTimeQuery,
  useGetEntityQuery,
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
  useGetAdminHighlightsQuery,
  useAddAdminHighlightMutation,
  useGetEntityHighlightsQuery,
  useGetEntityOwnHighlightsQuery,
  useSelectAdminHighlightMutation,
  useUnselectAdminHighlightMutation,
  useUpdateHighlightMutation,
  useAddCustomHighlightMutation,
  useDeleteHighlightMutation,
  useGetAllUsersQuery,
  // Lead hooks moved to leadApi.js
  useGetAdminCampaignsQuery,
  useCreateAdminCampaignMutation,
  useSendAdminCampaignMutation,
  useGetCampaignAudienceEstimateMutation,
  useGetCampaignAudiencePreviewMutation,
  useGetAdminServiceLocationsQuery,
  useDeleteAdminCampaignMutation,
  useApproveRejectEntityMutation,
  useDeleteEntityMutation,
  useRestoreEntityMutation,
  useGetAllBookingsQuery,
  useUpdateBookingStatusMutation,
  useDeleteBookingMutation,
  useGetMasterDataQuery,
  useCreateMasterDataMutation,
  useUpdateMasterDataMutation,
  useDeleteMasterDataMutation,
  useGetReferralsQuery,
  useUpdateReferralStatusMutation,
  useDeleteReferralMutation,
  useGetVisitorAnalyticsQuery,
  useGetMasterDataByEntityQuery,
  useGetEntityAuditByIdQuery,
  useApproveAmenityAuditMutation,
  useRejectAmenityAuditMutation,
  useApproveSpaceTypeAuditMutation,
  useRejectSpaceTypeAuditMutation,
  useApproveGstAuditMutation,
  useRejectGstAuditMutation,
  useSendNotificationToUserMutation,
  useSendNotificationToAllProfessionalsMutation,
  useUpdateAdminUserMutation,
  useBlockUserMutation,
  useChangeUserRoleMutation,
  useDeleteUserMutation,
  useRestoreUserMutation,
  useGenerateMagicLinkMutation,
  useGetAllAdminSubscriptionsQuery,
  useGetAdminSubscriptionByIdQuery,
  useGetAdminSupportTicketsQuery,
  useGetAdminSupportTicketByIdQuery,
  useUpdateSupportTicketStatusMutation,
  useRespondToSupportTicketMutation,
  useGetAgendaJobsQuery,
  useGetAgendaStatsQuery,
  useTriggerAgendaJobMutation,
  useCancelAgendaJobMutation,
  useToggleAgendaJobMutation,
  useGetAdminPaymentTransactionsQuery,
  useGetAdminWalletTransactionsQuery,
  useIssueAdminRefundMutation,
  useGetTransactionStatsQuery,
  useInvalidateGlobalCacheMutation,
  useGetWebVitalsSummaryQuery,
  useGetWorstPerformingPathsQuery,
  useGetCriticalPathsPerformanceQuery,
  useGetRawWebVitalsQuery,
  useGetPerformanceConfigQuery,
  useUpdatePerformanceConfigMutation,
  useDeleteRawMetricMutation,
  useClearMetricsMutation,
  useGetAdminCreditsSummaryQuery,
  useGetAdminUserCreditDetailQuery,
  useGetAdminConnectionsQuery,
  useSeverAdminConnectionMutation,
  useGetAdminConversationsQuery,
  useGetAdminConversationMessagesQuery,
  useDeleteAdminMessageMutation,
  useGetAdminCommunityPostsQuery,
  useDeleteAdminCommunityPostMutation,
  useGetCommissionRulesQuery,
  useGetCommissionRuleByIdQuery,
  useCreateCommissionRuleMutation,
  useUpdateCommissionRuleMutation,
  useDeactivateCommissionRuleMutation,
  useSimulateCommissionRuleMutation,
  useGetPlatformRevenueQuery,
} = adminApi;

export const useGetAllMasterDataQuery = adminApi.useGetAllMasterDataQuery;
