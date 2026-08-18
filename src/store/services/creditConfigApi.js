import { api } from '@/store/services/api';
import { useEffect, useState } from 'react';

export const creditConfigApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCreditConfig: builder.query({
      query: () => '/creditpoint/config',
      transformResponse: (response) =>
        response?.creditValueInINR != null ? response : response?.data ?? response,
      providesTags: ['CreditConfig'],
    }),
    previewCreditRedemption: builder.mutation({
      query: (body) => ({
        url: '/creditpoint/preview-redeem',
        method: 'POST',
        body,
      }),
      transformResponse: (response) =>
        response?.payableAmount != null ? response : response?.data ?? response,
    }),
  }),
});

export const { useGetCreditConfigQuery, usePreviewCreditRedemptionMutation } = creditConfigApi;

/** Debounced backend preview for credit redemption (Send Money, food orders, etc.). */
export function useCreditRedemptionPreview({
  payableAmountInr = 0,
  creditsRequested = 0,
  availableCredits,
  enabled = true,
}) {
  const [preview, setPreview] = useState(null);
  const [previewRedemption, { isLoading }] = usePreviewCreditRedemptionMutation();

  useEffect(() => {
    const base = Math.max(0, Number(payableAmountInr) || 0);
    if (!enabled || base <= 0) {
      setPreview(null);
      return;
    }

    const timer = setTimeout(() => {
      previewRedemption({
        payableAmountInr: base,
        creditsRequested,
        availableCredits,
      })
        .unwrap()
        .then(setPreview)
        .catch(() => setPreview(null));
    }, 300);

    return () => clearTimeout(timer);
  }, [payableAmountInr, creditsRequested, availableCredits, enabled, previewRedemption]);

  return { preview, isPreviewLoading: isLoading };
}
