import { api } from '@/store/services/api';

export const eventApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Public
    getEvents: builder.query({
      query: ({ venueId, category, hostId, 'all', page = 1, limit = 20 } = {}) => {
        const params = new URLSearchParams();
        if (venueId) params.append('venueId', venueId);
        if (category) params.append('category', category);
        if (hostId) params.append('hostId', hostId);
        if (city) params.append('city', city);
        params.append('page', page);
        params.append('limit', limit);
        const qs = params.toString();
        return { url: `/events${qs ? `?${qs}` : ''}`, method: 'GET' };
      },
      refetchOnMountOrArgChange: true,
      providesTags: ['Events'],
    }),

    getEventById: builder.query({
      query: (eventId) => ({
        url: `/events/${eventId}`,
        method: 'GET',
      }),
      refetchOnMountOrArgChange: true,
      providesTags: (result, error, eventId) => [{ type: 'Events', id: eventId }],
    }),

    // Authenticated user
    createEvent: builder.mutation({
      query: (payload) => ({
        url: '/events',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['Events'],
    }),

    createEventFeeOrder: builder.mutation({
      query: () => ({
        url: '/payment/create-event-creation-order',
        method: 'POST',
      }),
    }),

    updateEvent: builder.mutation({
      query: ({ eventId, ...patch }) => ({
        url: `/events/${eventId}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: ['Events'],
    }),
    
    addEventHighlights: builder.mutation({
      query: ({ eventId, highlights }) => ({
        url: `/events/${eventId}/highlights`,
        method: 'PATCH',
        body: { highlights },
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'Events', id: eventId }],
    }),

    requestEventChange: builder.mutation({
      query: ({ eventId, ...payload }) => ({
        url: `/events/${eventId}/request-change`,
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['Events'],
    }),

    exportRegistrations: builder.mutation({
      query: ({ eventId, startDate, endDate }) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        const qs = params.toString();
        return {
          url: `/events/${eventId}/registrations/export${qs ? `?${qs}` : ''}`,
          method: 'GET',
          responseHandler: (response) => response.text(),
        };
      },
    }),

    broadcastEvent: builder.mutation({
      query: ({ eventId }) => ({
        url: `/events/${eventId}/broadcast`,
        method: 'POST',
      }),
    }),

    registerForEvent: builder.mutation({
      query: ({
        eventId,
        bookedSeats = 1,
        paymentMethod = '',
        couponCode = '',
        ticketCategory = '',
        ticketTierId = null,
      } = {}) => ({
        url: `/events/${eventId}/register`,
        method: 'POST',
        body: { bookedSeats, paymentMethod, couponCode, ticketCategory, ticketTierId },
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Events', id: eventId },
        { type: 'Events', id: 'LIST' },
        'Events',
      ],
    }),

    getMyEvents: builder.query({
      query: () => ({
        url: '/events/user/me',
        method: 'GET',
      }),
      refetchOnMountOrArgChange: true,
      providesTags: ['Events'],
      transformResponse: (response) =>
        response?.success ? response : { hosted: [], joined: [] },
    }),

    // Entity Manager - Get events pending approval at their venue
    getVenuePendingEvents: builder.query({
      query: ({ page = 1, limit = 50 } = {}) => ({
        url: '/events/venue/pending',
        method: 'GET',
        params: {
          page,
          limit,
        },
      }),
      refetchOnMountOrArgChange: true,
      providesTags: ['Events'],
    }),

    // Entity Manager - Approve event at their venue
    approveVenueEvent: builder.mutation({
      query: ({ eventId, venueNotes, visibility } = {}) => ({
        url: `/events/venue/${eventId}/approve`,
        method: 'PUT',
        body: { venueNotes, visibility },
      }),
      invalidatesTags: ['Events'],
    }),

    // Entity Manager - Reject event at their venue
    rejectVenueEvent: builder.mutation({
      query: ({ eventId, venueNotes, visibility } = {}) => ({
        url: `/events/venue/${eventId}/reject`,
        method: 'PUT',
        body: { venueNotes, visibility },
      }),
      invalidatesTags: ['Events'],
    }),

    // Admin
    getAdminEvents: builder.query({
      query: ({
        status,
        venueId,
        hostId,
        visibility,
        category,
        dateFilter,
        search,
        changeRequestStatus,
        requesterRole,
        page = 1,
        limit = 50,
      } = {}) => ({
        url: `/admin/events`,
        method: 'GET',
        params: {
          ...(status ? { status } : {}),
          ...(venueId ? { venueId } : {}),
          ...(hostId ? { hostId } : {}),
          ...(visibility ? { visibility } : {}),
          ...(category ? { category } : {}),
          ...(dateFilter ? { dateFilter } : {}),
          ...(search ? { search } : {}),
          ...(changeRequestStatus ? { changeRequestStatus } : {}),
          ...(requesterRole ? { requesterRole } : {}),
          page,
          limit,
        },
      }),
      refetchOnMountOrArgChange: true,
      providesTags: ['Events'],
    }),

    getAdminEventById: builder.query({
      query: (eventId) => ({
        url: `/admin/events/${eventId}`,
        method: 'GET',
      }),
      refetchOnMountOrArgChange: true,
      providesTags: (result, error, eventId) => [{ type: 'Events', id: eventId }],
    }),

    createAdminEvent: builder.mutation({
      query: (payload) => ({
        url: '/admin/events',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['Events'],
    }),

    approveEvent: builder.mutation({
      query: ({ eventId, adminNotes, visibility } = {}) => ({
        url: `/admin/events/${eventId}/approve`,
        method: 'PUT',
        body: { adminNotes, visibility },
      }),
      invalidatesTags: ['Events'],
    }),

    rejectEvent: builder.mutation({
      query: ({ eventId, adminNotes, visibility } = {}) => ({
        url: `/admin/events/${eventId}/reject`,
        method: 'PUT',
        body: { adminNotes, visibility },
      }),
      invalidatesTags: ['Events'],
    }),
    adminUpdateEvent: builder.mutation({
      query: ({ eventId, ...patch }) => ({
        url: `/admin/events/${eventId}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: ['Events'],
    }),

    cancelEvent: builder.mutation({
      query: ({ eventId, adminNotes } = {}) => ({
        url: `/admin/events/${eventId}/cancel`,
        method: 'PUT',
        body: { adminNotes },
      }),
      invalidatesTags: ['Events'],
    }),

    deleteAdminEvent: builder.mutation({
      query: (eventId) => ({
        url: `/admin/events/${eventId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Events'],
    }),

    // Event Payment - Quote the price for a seat count / ticket tier / coupon combination.
    // `ticketCategory` and `ticketTierId` are load-bearing: without them the backend falls back
    // to ticketTiers[0] and quotes the wrong tier's price.
    calculateEventPrice: builder.mutation({
      query: ({
        eventId,
        bookedSeats,
        couponCode = '',
        ticketCategory = '',
        ticketTierId = null,
      }) => ({
        url: '/events/payment/calculate-price',
        method: 'POST',
        body: { eventId, bookedSeats, couponCode, ticketCategory, ticketTierId },
      }),
    }),

    // Event Payment - Create payment order for event registration.
    // `amount` is deliberately not sent: the server recomputes the price and ignores any
    // client-supplied total.
    createEventPaymentOrder: builder.mutation({
      query: ({
        eventId,
        bookedSeats,
        couponCode = '',
        ticketCategory = '',
        ticketTierId = null,
      }) => ({
        url: '/events/payment/create-order',
        method: 'POST',
        body: { eventId, bookedSeats, couponCode, ticketCategory, ticketTierId },
      }),
    }),

    // Event Payment - Verify payment and register for event
    verifyEventPaymentAndRegister: builder.mutation({
      query: ({ orderId, paymentId, signature, transactionId }) => ({
        url: '/events/payment/verify-and-register',
        method: 'POST',
        body: { orderId, paymentId, signature, transactionId },
      }),
      invalidatesTags: (result) => {
        const eventId =
          result?.data?.event?._id ||
          result?.data?.registration?.eventId?._id ||
          result?.data?.registration?.eventId;
        return eventId
          ? [{ type: 'Events', id: eventId }, { type: 'Events', id: 'LIST' }, 'Events']
          : [{ type: 'Events', id: 'LIST' }, 'Events'];
      },
    }),

    exportRegistrations: builder.mutation({
      query: ({ eventId, startDate, endDate }) => ({
        url: `/events/${eventId}/registrations/export`,
        method: 'GET',
        params: { startDate, endDate },
        responseHandler: (response) => response.blob(),
      }),
    }),

    broadcastEvent: builder.mutation({
      query: ({ eventId }) => ({
        url: `/events/${eventId}/broadcast`,
        method: 'POST',
      }),
    }),

    // ─── Invite-Only Event Management ───
    sendEventInvites: builder.mutation({
      query: ({ eventId, emails }) => ({
        url: `/events/${eventId}/invites`,
        method: 'POST',
        body: { emails },
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'Events', id: eventId }],
    }),

    acceptEventInvite: builder.mutation({
      query: ({ eventId, token }) => ({
        url: `/events/${eventId}/invites/accept`,
        method: 'POST',
        body: { token },
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Events', id: `invites-${eventId}` },
        { type: 'Events', id: eventId },
        'Events',
      ],
    }),

    getEventInvites: builder.query({
      query: ({ eventId }) => ({
        url: `/events/${eventId}/invites`,
        method: 'GET',
      }),
      providesTags: (result, error, { eventId }) => [{ type: 'Events', id: `invites-${eventId}` }],
    }),

    revokeEventInvite: builder.mutation({
      query: ({ eventId, inviteId }) => ({
        url: `/events/${eventId}/invites/${inviteId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'Events', id: `invites-${eventId}` }],
    }),

    requestEventInvite: builder.mutation({
      query: ({ eventId, userNote }) => ({
        url: `/events/${eventId}/request-invite`,
        method: 'POST',
        body: { userNote },
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'Events', id: `invites-${eventId}` }, { type: 'Events', id: eventId }, 'Events'],
    }),

    rejectEventInviteRequest: builder.mutation({
      query: ({ eventId, inviteId, adminNote }) => ({
        url: `/events/${eventId}/invites/${inviteId}/reject`,
        method: 'PUT',
        body: { adminNote },
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'Events', id: `invites-${eventId}` }],
    }),

    // ─── QR Scan / Check-In ───
    scanAttendeePass: builder.mutation({
      query: ({ eventId, registrationId }) => ({
        url: `/events/${eventId}/scan`,
        method: 'POST',
        body: { registrationId },
      }),
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventByIdQuery,
  useGetMyEventsQuery,
  useCreateEventMutation,
  useCreateEventFeeOrderMutation,
  useUpdateEventMutation,
  useAddEventHighlightsMutation,
  useRequestEventChangeMutation,
  useRegisterForEventMutation,
  useGetVenuePendingEventsQuery,
  useApproveVenueEventMutation,
  useRejectVenueEventMutation,
  useGetAdminEventsQuery,
  useGetAdminEventByIdQuery,
  useCreateAdminEventMutation,
  useApproveEventMutation,
  useRejectEventMutation,
  useAdminUpdateEventMutation,
  useCancelEventMutation,
  useDeleteAdminEventMutation,
  useCalculateEventPriceMutation,
  useCreateEventPaymentOrderMutation,
  useVerifyEventPaymentAndRegisterMutation,
  useExportRegistrationsMutation,
  useBroadcastEventMutation,
  useSendEventInvitesMutation,
  useAcceptEventInviteMutation,
  useGetEventInvitesQuery,
  useRevokeEventInviteMutation,
  useRequestEventInviteMutation,
  useRejectEventInviteRequestMutation,
  useScanAttendeePassMutation,
} = eventApi;
