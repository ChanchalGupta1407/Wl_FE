import { api } from '@/store/services/api';

export const organisationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllOrganisations: builder.query({
      query: ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        return `/admin/organisations?${params.toString()}`;
      },
      providesTags: ['Organisations'],
    }),
    getPendingOrganisations: builder.query({
      query: ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.append('search', search);
        if (status) params.append('status', status);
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
        return `/organisations/${organisationId}/employees?${params.toString()}`;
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
  }),
});

export const {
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
  useCreateShiftMutation,
  useGetAllShiftsQuery,
  useGetShiftByIdQuery,
  useUpdateShiftMutation,
  useDeleteShiftMutation,
  useGetUserShiftsQuery,
} = organisationApi;
