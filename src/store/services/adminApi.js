import { api } from '@/store/services/api';

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({

    getDashBoardDataAdmin: builder.query({
      query: () => '/dashboard/admin',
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

        return `/admin/entities?${params.toString()}`;
      },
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
    }),
    getAllUsers: builder.query({
      query: ({ page = 1, limit = 10, role, search }) => {
        const params = new URLSearchParams({
          page,
          limit,
        });
        if (role) params.append('role', role);
        if (search) params.append('search', search);
        return `/user/all?${params.toString()}`;
      },
      providesTags: ['Users'],
    }),
    blockUser: builder.mutation({
      query: ({ userId, isBlocked }) => ({
        url: `/user/block/${userId}`,
        method: 'PUT',
        body: { isBlocked },
      }),
      invalidatesTags: ['Users'],
    }),
    changeUserRole: builder.mutation({
      query: ({ userId, role }) => ({
        url: `/user/role/${userId}`,
        method: 'PUT',
        body: { role },
      }),
      invalidatesTags: ['Users'],
    }),
    deleteUser: builder.mutation({
      query: (userId) => ({
        url: `/user/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Users'],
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
    getAllBookings: builder.query({
      query: ({ page = 1, limit = 10, userId, entityId, status, startDate, endDate }) => {
        const params = new URLSearchParams({
          page,
          limit,
        });
        if (userId) params.append('userId', userId);
        if (entityId) params.append('entityId', entityId);
        if (status) params.append('status', status);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/admin/bookings?${params.toString()}`;
      },
      providesTags: ['Bookings'],
    }),
    updateBookingStatus: builder.mutation({
      query: ({ bookingId, status }) => ({
        url: `/admin/booking/status/${bookingId}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Bookings'],
    }),
    deleteBooking: builder.mutation({
      query: (bookingId) => ({
        url: `/admin/booking/${bookingId}`,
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
      invalidatesTags: (result, error, id) => ['MasterData'],
    }),
    getReferrals: builder.query({
      query: (referrerId) => {
        const params = new URLSearchParams();
        if (referrerId) {
          params.append('referrerId', referrerId);
        }
        return `/referral?${params.toString()}`;
      },
      providesTags: ['Referrals'],
    }),
    updateReferralStatus: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/referrals/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Referrals'],
    }),
    deleteReferral: builder.mutation({
      query: (id) => ({
        url: `/referrals/${id}`,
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
    getAllOrganisations: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => {
        const params = new URLSearchParams({ page, limit });
        return `/admin/organisations?${params.toString()}`;
      },
      providesTags: ['Organisations'],
    }),
    getPendingOrganisations: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => {
        const params = new URLSearchParams({ page, limit });
        return `/admin/organisations/pending?${params.toString()}`;
      },
      providesTags: ['Organisations'],
    }),
    verifyOrganisation: builder.mutation({
      query: ({ organisationId, status }) => ({
        url: `/admin/organisations/${organisationId}/verify`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Organisations'],
    }),
    deleteOrganisation: builder.mutation({
      query: (organisationId) => ({
        url: `/admin/organisations/${organisationId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Organisations'],
    }),
    getOrganisationEmployees: builder.query({
      query: ({ organisationId, page = 1, limit = 10, search }) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        return `/admin/organisations/${organisationId}/employees?${params.toString()}`;
      },
      providesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    updateOrganisationEmployee: builder.mutation({
      query: ({ organisationId, employeeId, role }) => ({
        url: `/admin/organisations/${organisationId}/employees/${employeeId}`,
        method: 'PUT',
        body: { role },
      }),
      invalidatesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    removeOrganisationEmployee: builder.mutation({
      query: ({ organisationId, employeeId }) => ({
        url: `/admin/organisations/${organisationId}/employees/${employeeId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    adminCreateOrganisation: builder.mutation({
      query: (organisationData) => ({
        url: '/admin/organisations',
        method: 'POST',
        body: organisationData,
      }),
      invalidatesTags: ['Organisations'],
    }),
    adminAddEmployeeToOrganisation: builder.mutation({
      query: (employeeData) => ({
        url: '/admin/organisations/employees',
        method: 'POST',
        body: employeeData,
      }),
      invalidatesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    getOrganisationById: builder.query({
      query: (organisationId) => `/admin/organisations/${organisationId}`,
      providesTags: (result, error, organisationId) => [
        { type: 'Organisations', id: organisationId },
      ],
    }),
  }),
});

export const {
  useGetPendingAuditsQuery,
  useGetDashBoardDataAdminQuery,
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
  useGetUserManagementQuery,
  useGetAllUsersQuery,
  useBlockUserMutation,
  useChangeUserRoleMutation,
  useDeleteUserMutation,
  useApproveRejectEntityMutation,
  useDeleteEntityMutation,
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
  useGetAllOrganisationsQuery,
  useGetPendingOrganisationsQuery,
  useVerifyOrganisationMutation,
  useDeleteOrganisationMutation,
  useGetOrganisationEmployeesQuery,
  useUpdateOrganisationEmployeeMutation,
  useRemoveOrganisationEmployeeMutation,
  useAdminCreateOrganisationMutation,
  useAdminAddEmployeeToOrganisationMutation,
  useGetOrganisationByIdQuery,
} = adminApi;

export const useGetAllMasterDataQuery = adminApi.useGetAllMasterDataQuery;
