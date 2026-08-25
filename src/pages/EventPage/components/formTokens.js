/**
 * Shared field tokens for the Create/Edit Event form.
 *
 * These were previously duplicated — and quietly diverged — across CreateEvent.jsx and each of its
 * sub-components, so adjacent cells in the same grid row rendered at different heights, radii and
 * type sizes. Import from here rather than re-declaring.
 */

/**
 * Base control style for text/number/date inputs and textareas.
 *
 * `text-base sm:text-sm` is deliberate and must not be "corrected" to the usual small-to-large
 * ramp: iOS WKWebView auto-zooms the page whenever a focused input renders below 16px, and the
 * Flutter WebView wrapper is a primary surface for this product. 16px on phones prevents that
 * zoom; 14px from `sm:` up keeps desktop density.
 *
 * `min-h-[44px]` holds the control at the minimum comfortable touch target — `py-2.5` alone left
 * it at ~38px.
 */
export const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15';

/** Field label. One definition so labels don't render at 14px in one column and 16px in the next. */
export const labelClass = 'mb-2 block text-sm sm:text-base font-semibold text-slate-700';

/**
 * Trigger for the shared `Select` primitive (`features/BookingOverview/ui/select.jsx`).
 *
 * That primitive's `modernStyle` hardcodes `mt-1` and `text-xs md:text-sm`, which pushes every
 * select 4px below its row sibling and renders it at 12px on phones. Overriding here with `!`
 * keeps the shared component untouched — it is used well beyond the Events feature.
 */
export const selectTriggerClass = `${inputClass} !mt-0 !text-base sm:!text-sm !border-slate-200`;

/** Container for a repeated-row group (a ticket tier, a coupon, an offer row). */
export const cardClass = 'rounded-2xl border border-slate-200 bg-slate-50/70 p-4';

/** Helper text under a field. */
export const helpTextClass = 'mt-1.5 text-xs text-slate-500';

/** Inline validation message. Paired with `aria-describedby` on the field it belongs to. */
export const errorTextClass = 'mt-1.5 text-xs font-medium text-red-600';
