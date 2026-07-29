import PropTypes from 'prop-types';

/**
 * PromoCodeBadge — a compact chip/badge showing a promo code's discount.
 * Used on WorkspaceCard, WorkspaceList, BookingModal best-promo banner,
 * and the admin PromoCode Builder preview.
 *
 * Props:
 *  - code          {string}  The promo code string
 *  - discountType  {string}  'percentage' | 'fixed_amount' | 'free_hours'
 *  - discountValue {number}  Numeric value of the discount
 *  - freeHoursValue {number} Used when discountType === 'free_hours'
 *  - applyTo       {object}  { bookings, fnb } booleans for scope labels
 *  - isExpired     {boolean} Dims the badge if true
 *  - isHidden      {boolean} Shows a 🔒 indicator for hidden/invite-only codes
 *  - size          {string}  'sm' | 'md' (default 'sm')
 */
export default function PromoCodeBadge({
  code,
  discountType,
  discountValue,
  freeHoursValue,
  applyTo = {},
  isExpired = false,
  isHidden = false,
  size = 'sm',
}) {
  const discountLabel = getDiscountLabel(discountType, discountValue, freeHoursValue);
  const scopeLabel = getScopeLabel(applyTo);

  const isSm = size === 'sm';

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-all
        ${isSm ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 text-xs'}
        ${isExpired
          ? 'bg-gray-100 border-gray-200 text-gray-400'
          : 'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100'
        }`}
      title={`${code}${isExpired ? ' (Expired)' : ''}${isHidden ? ' • Invite-only' : ''}`}
    >
      {/* Discount label */}
      <span className="font-bold">
        {isHidden && <span className="mr-0.5 opacity-60">🔒</span>}
        {discountLabel}
      </span>

      {/* Scope pill */}
      {scopeLabel && (
        <span
          className={`rounded-full bg-white border font-normal text-gray-500
            ${isSm ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'}
            ${isExpired ? 'border-gray-200' : 'border-teal-200'}`}
        >
          {scopeLabel}
        </span>
      )}
    </div>
  );
}

PromoCodeBadge.propTypes = {
  code: PropTypes.string.isRequired,
  discountType: PropTypes.oneOf(['percentage', 'fixed_amount', 'free_hours']).isRequired,
  discountValue: PropTypes.number,
  freeHoursValue: PropTypes.number,
  applyTo: PropTypes.shape({
    bookings: PropTypes.bool,
    fnb: PropTypes.bool,
  }),
  isExpired: PropTypes.bool,
  isHidden: PropTypes.bool,
  size: PropTypes.oneOf(['sm', 'md']),
};

// ─── Helpers ────────────────────────────────────────────────────────────────

export function getDiscountLabel(discountType, discountValue, freeHoursValue) {
  if (discountType === 'free_hours') {
    const hrs = freeHoursValue || discountValue || 1;
    return `${hrs} FREE Hr${hrs !== 1 ? 's' : ''}`;
  }
  if (discountType === 'fixed_amount') return `₹${discountValue} OFF`;
  // percentage (default)
  return `${discountValue}% OFF`;
}

function getScopeLabel({ bookings, fnb }) {
  if (bookings && fnb) return 'Bookings & F&B';
  if (bookings) return 'Bookings';
  if (fnb) return 'F&B';
  return null;
}
