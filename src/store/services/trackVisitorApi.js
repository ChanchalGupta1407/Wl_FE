import { api } from '@/store/services/api';

export const visitorPublicApi = api.injectEndpoints({
  endpoints: (builder) => ({
    trackVisitor: builder.mutation({
      query: (body) => ({
        url: '/track-visitor',
        method: 'POST',
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useTrackVisitorMutation } = visitorPublicApi;
