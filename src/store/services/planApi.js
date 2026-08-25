import { api } from './api'; // Import the main API service

const injectedRtkApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllPlans: builder.query({
      query: ({ page = 1, limit = 10, userType = '', search = '' } = {}) => {
        let url = `/admin/plans?page=${page}&limit=${limit}`;
        if (userType) url += `&userType=${encodeURIComponent(userType)}`;
        if (search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
        return url;
      },
      providesTags: ['Plan'],
    }),
    getPlanById: builder.query({
      query: (id) => `/admin/plans/${id}`,
      providesTags: (result, error, id) => [{ type: 'Plan', id }],
    }),
    getDayPassPlanTemplates: builder.query({
      query: () => '/admin/plans/templates/day-pass',
    }),
    syncDayPassPlans: builder.mutation({
      query: () => ({
        url: '/admin/plans/sync-day-pass',
        method: 'POST',
      }),
      invalidatesTags: ['Plan'],
    }),
    createPlan: builder.mutation({
      query: (newPlan) => ({
        url: '/admin/plans',
        method: 'POST',
        body: newPlan,
      }),
      invalidatesTags: ['Plan'],
    }),
    updatePlan: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/admin/plans/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Plan', id }],
    }),
    deletePlan: builder.mutation({
      query: (id) => ({
        url: `/admin/plans/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Plan'],
    }),
  }),
});

export const {
  useGetAllPlansQuery,
  useGetPlanByIdQuery,
  useGetDayPassPlanTemplatesQuery,
  useSyncDayPassPlansMutation,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
} = injectedRtkApi;
