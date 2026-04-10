import { api } from '@/store/services/api';

export const organisationApi = api.injectEndpoints({
  tagTypes: ['OrganisationEmployee', 'OrganisationDashboard'],
  endpoints: (builder) => ({
    getAllOrganisations: builder.query({
      query: ({ page = 1, limit = 10, search = '', status = '', includeDeleted, onlyDeleted } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (includeDeleted) params.append('includeDeleted', includeDeleted);
        if (onlyDeleted) params.append('onlyDeleted', onlyDeleted);
        return `/admin/organisations?${params.toString()}`;
      },
      providesTags: ['Organisations'],
    }),
    getPendingOrganisations: builder.query({
      query: ({ page = 1, limit = 10, search = '', status = '', includeDeleted, onlyDeleted } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (includeDeleted) params.append('includeDeleted', includeDeleted);
        if (onlyDeleted) params.append('onlyDeleted', onlyDeleted);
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
    restoreOrganisation: builder.mutation({
      query: (organisationId) => ({
        url: `/admin/organisations/${organisationId}/restore`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Organisations'],
    }),
    getOrganisationDashboardStats: builder.query({
      query: (organisationId) => `/organisations/${organisationId}/dashboard-stats`,
      providesTags: ['OrganisationDashboard'],
    }),
    getOrganisationEmployees: builder.query({
      query: ({ organisationId, page = 1, limit = 10, search, status }) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        return `/organisations/${organisationId}/employees?${params.toString()}`;
      },
      providesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    updateOrganisationEmployee: builder.mutation({
      query: ({ organisationId, employeeId, body }) => ({
        url: `/organisations/${organisationId}/employees/${employeeId}`,
        method: 'PUT',
        body: body,
      }),
      invalidatesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    removeOrganisationEmployee: builder.mutation({
      query: ({ organisationId, employeeId }) => ({
        url: `/organisations/${organisationId}/employees/${employeeId}`,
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
    addEmployeeToOrganisation: builder.mutation({
      query: ({ organisationId, ...employeeData }) => ({
        url: `/organisations/${organisationId}/employees`,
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
    createShift: builder.mutation({
      query: ({ organisationId, ...shiftData }) => ({
        url: `/organisations/${organisationId}/shifts`,
        method: 'POST',
        body: shiftData,
      }),
      invalidatesTags: ['Shifts'],
    }),
    getAllShifts: builder.query({
      query: ({ organisationId, page = 1, limit = 10, search }) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        return `/organisations/${organisationId}/shifts?${params.toString()}`;
      },
      providesTags: ['Shifts'],
    }),
    getShiftById: builder.query({
      query: ({ organisationId, shiftId }) => `/organisations/${organisationId}/shifts/${shiftId}`,
      providesTags: (result, error, { shiftId }) => [{ type: 'Shifts', id: shiftId }],
    }),
    updateShift: builder.mutation({
      query: ({ organisationId, shiftId, ...updateData }) => ({
        url: `/organisations/${organisationId}/shifts/${shiftId}`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: (result, error, { shiftId }) => [{ type: 'Shifts', id: shiftId }],
    }),
    deleteShift: builder.mutation({
      query: ({ organisationId, shiftId }) => ({
        url: `/organisations/${organisationId}/shifts/${shiftId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Shifts'],
    }),
    getUserShifts: builder.query({
      query: (userId) => `/user/${userId}/shifts`,
      providesTags: ['Shifts'],
    }),
    getMyOrganisation: builder.query({
      query: () => `/organisations/my-organisation`,
      providesTags: ['Organisation'],
    }),
    updateMyOrganisation: builder.mutation({
      query: ({ organisationId, ...data }) => ({
        url: `/organisations/${organisationId}/profile`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Organisation'],
    }),
    respondToInvitation: builder.mutation({
      query: ({ token, response }) => ({
        url: `/employees/invitations/${token}/respond`,
        method: 'POST',
        body: { response },
      }),
      invalidatesTags: ['OrganisationEmployee'], // Invalidate employee list after response
    }),
    resendEmployeeVerification: builder.mutation({
      query: ({ organisationId, employeeId }) => ({
        url: `/organisations/${organisationId}/employees/${employeeId}/resend-verification`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
    updateEmployeeBlockStatus: builder.mutation({
      query: ({ organisationId, employeeId, isBlocked }) => ({
        url: `/organisations/${organisationId}/employees/${employeeId}/block-status`,
        method: 'PUT',
        body: { isBlocked },
      }),
      invalidatesTags: (result, error, { organisationId }) => [
        { type: 'Employees', id: organisationId },
      ],
    }),
  }),
});

export const {
  useGetAllOrganisationsQuery,
  useGetPendingOrganisationsQuery,
  useVerifyOrganisationMutation,
  useDeleteOrganisationMutation,
  useRestoreOrganisationMutation,
  useGetOrganisationEmployeesQuery,
  useUpdateOrganisationEmployeeMutation,
  useRemoveOrganisationEmployeeMutation,
  useAdminCreateOrganisationMutation,
  useAddEmployeeToOrganisationMutation,
  useCreateShiftMutation,
  useGetAllShiftsQuery,
  useGetShiftByIdQuery,
  useUpdateShiftMutation,
  useDeleteShiftMutation,
  useGetUserShiftsQuery,
  useGetOrganisationDashboardStatsQuery,
  useGetMyOrganisationQuery,
  useUpdateMyOrganisationMutation,
  useRespondToInvitationMutation,
  useResendEmployeeVerificationMutation,
  useUpdateEmployeeBlockStatusMutation,
  useGetOrganisationByIdQuery,
} = organisationApi;
