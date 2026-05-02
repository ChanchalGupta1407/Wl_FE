import { api } from '@/store/services/api';

export const supportTicketApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create a new support ticket
    createSupportTicket: builder.mutation({
      query: (formData) => ({
        url: '/support-tickets',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['UserSupportTickets'],
    }),

    // Get user's support tickets
    getUserSupportTickets: builder.query({
      query: ({ userId, status, page = 1, limit = 10 }) => {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        return `/support-tickets/user/${userId}?${params.toString()}`;
      },
      providesTags: ['UserSupportTickets'],
    }),

    // Get single support ticket by ID
    getSupportTicketById: builder.query({
      query: (ticketId) => `/support-tickets/${ticketId}`,
      providesTags: (result, error, ticketId) => [{ type: 'UserSupportTickets', id: ticketId }],
    }),
  }),
});

export const {
  useCreateSupportTicketMutation,
  useGetUserSupportTicketsQuery,
  useGetSupportTicketByIdQuery,
} = supportTicketApi;
