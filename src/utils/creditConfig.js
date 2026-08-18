/**
 * Display-only helpers — NO business calculations.
 * All credit math comes from backend APIs (`/creditpoint/config`, `/creditpoint/preview-redeem`,
 * `/bookings/calculate-price`, balance endpoint).
 */

/** Format credits as INR using the server-provided rate. */
export const formatCreditsAsInr = (credits, creditValueInr) => {
  if (creditValueInr == null) return '—';
  const n = Number(credits) || 0;
  const rate = Number(creditValueInr) || 0;
  return `₹${(Math.round(n * rate * 100) / 100).toFixed(2)}`;
};

/** Numeric INR value for display when backend did not pre-compute it. */
export const creditsToInrDisplay = (credits, creditValueInr) => {
  if (creditValueInr == null) return null;
  const n = Number(credits) || 0;
  const rate = Number(creditValueInr) || 0;
  return Math.round(n * rate * 100) / 100;
};
