import PropTypes from 'prop-types';

/**
 * PromoDiscountRow — a price-breakdown line item for promo discounts.
 * Used in BookingModal, EventBookingConfirmPage, and ReceiptModal.
 *
 * Props:
 *  - code            {string}  The applied promo code
 *  - discountAmount  {number}  The monetary discount amount in ₹
 *  - onRemove        {fn}      Optional — shows a remove link if provided
 *  - className       {string}  Extra class overrides
 */
export default function PromoDiscountRow({ code, discountAmount, onRemove, className = '' }) {
  if (!code || discountAmount === undefined) return null;

  return (
    <div
      className={`flex items-center justify-between gap-3 ${className}`}
      aria-label={`Promo code ${code} discount`}
    >
      {/* Left: label */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm text-green-600 font-semibold flex items-center gap-1.5">
          <span className="text-base leading-none">🎟</span>
          Promo ({code})
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[10px] text-gray-400 hover:text-red-500 transition-colors font-medium underline underline-offset-2 flex-shrink-0"
            aria-label={`Remove promo code ${code}`}
          >
            Remove
          </button>
        )}
      </div>

      {/* Right: discount amount */}
      <span className="text-sm font-bold text-green-600 whitespace-nowrap flex-shrink-0">
        − ₹{discountAmount.toLocaleString('en-IN')}
      </span>
    </div>
  );
}

PromoDiscountRow.propTypes = {
  code: PropTypes.string.isRequired,
  discountAmount: PropTypes.number.isRequired,
  onRemove: PropTypes.func,
  className: PropTypes.string,
};
