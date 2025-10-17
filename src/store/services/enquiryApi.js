import { api } from './api';

export const enquiryApi = api.injectEndpoints({
  endpoints: (builder) => ({
    sendEnquiry: builder.mutation({
      query: (body) => ({
        url: '/add-enquiry',
        method: 'POST',
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useSendEnquiryMutation } = enquiryApi;
