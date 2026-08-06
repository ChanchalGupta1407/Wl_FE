import { useState } from 'react';
import PropTypes from 'prop-types';
import Icon from '../../Icon/Icon';
import { getDiscountLabel } from './PromoCodeBadge';

/**
 * VoucherCard — a full voucher display card.
 * Used in:
 *  - Gift.jsx (dashboard voucher gallery)
 *  - PreLoginOffersPopup.jsx (unauthenticated carousel)
 *  - Admin PromoCode Builder preview (via compact mode)
 *
 * Props:
 *  - promo       {object}   PromoCode document from API
 *  - onCopy      {fn}       Called with code string when user copies
 *  - onClaim     {fn}       Called with promo when user clicks Claim Offer
 *  - onViewDetails {fn}     Called with promo to open detail modal
 *  - showActions {boolean}  Show Copy/Claim buttons (default true)
 *  - compact     {boolean}  Reduced-size layout for popups/carousels
 */
export default function VoucherCard({
  promo,
  onCopy,
  onClaim,
  onViewDetails,
  showActions = true,
  compact = false,
  showImageToggle = false,
}) {
  const [copied, setCopied] = useState(false);
  const [isImageVisible, setIsImageVisible] = useState(!showImageToggle);

  const discountLabel = getDiscountLabel(
    promo.discount_type,
    promo.discount_value,
    promo.free_hours_value,
  );

  const isExpired = promo.valid_until && new Date(promo.valid_until) < new Date();

  const validUntilText = promo.valid_until
    ? `Valid until ${new Date(promo.valid_until).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}`
    : 'No expiry';

  const entityName =
    promo.entity_name ||
    (promo.entity_id && (typeof promo.entity_id === 'object' ? promo.entity_id.name : null)) ||
    '';

  const handleCopy = () => {
    navigator.clipboard.writeText(promo.code).catch(() => {});
    setCopied(true);
    onCopy?.(promo.code);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`relative bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col
        ${compact ? 'text-xs' : ''}
        ${isExpired ? 'opacity-60' : 'hover:scale-[1.01]'}`}
    >
      {/* Top bar / image */}
      {(promo.voucher_image || promo.voucher_image_url) && isImageVisible ? (
        <div className={`w-full overflow-hidden bg-gray-50 ${compact ? 'h-24' : 'h-32'}`}>
          <img
            src={promo.voucher_image || promo.voucher_image_url}
            alt={promo.code}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        </div>
      ) : (
        <div className="w-full h-1.5 bg-gradient-to-r from-teal-500 to-teal-400 flex-shrink-0" />
      )}

      {/* Body */}
      <div className={`flex-grow ${compact ? 'p-3' : 'p-4'}`}>
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3
                className={`font-bold text-gray-800 truncate ${compact ? 'text-sm' : 'text-base'}`}
              >
                {promo.code}
              </h3>
              {showImageToggle && (promo.voucher_image || promo.voucher_image_url) && (
                <button
                  type="button"
                  onClick={() => setIsImageVisible(!isImageVisible)}
                  className="text-gray-400 hover:text-teal-600 transition-colors"
                  aria-label="Toggle Image"
                  title="Toggle Image"
                >
                  <Icon
                    name={isImageVisible ? 'EyeOffOutline' : 'EyeOutLIneWhite'}
                    className="w-4 h-4 text-current drop-shadow-none"
                  />
                </button>
              )}
            </div>
            {entityName && (
              <p className="text-[10px] text-gray-400 font-medium truncate">{entityName}</p>
            )}
          </div>

          {/* View-details button (optional) */}
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(promo)}
              className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full bg-teal-600 hover:bg-teal-700 transition-colors"
              aria-label="View voucher details"
            >
              <Icon name="EyeOutLIneWhite" className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Discount label */}
        <div className={`font-extrabold text-teal-600 mb-1.5 ${compact ? 'text-base' : 'text-xl'}`}>
          {discountLabel}
        </div>

        {/* Scope tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {promo.apply_to_bookings && (
            <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 border border-blue-100 rounded text-[9px] font-medium whitespace-nowrap">
              Bookings
            </span>
          )}
          {promo.apply_to_fnb_orders && (
            <span className="px-1.5 py-0.5 bg-amber-50 text-amber-600 border border-amber-100 rounded text-[9px] font-medium whitespace-nowrap">
              F&B Orders
            </span>
          )}
        </div>

        {/* Footer: validity + status */}
        <div className="flex items-center justify-between gap-2 text-[10px] text-gray-400 border-t border-gray-100 pt-2">
          <span className="truncate">{validUntilText}</span>
          <span
            className={`px-1.5 py-0.5 rounded-full font-semibold whitespace-nowrap ${
              isExpired
                ? 'bg-red-100 text-red-600'
                : promo.is_active
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500'
            }`}
          >
            {isExpired ? 'Expired' : promo.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      {/* Code bar + actions */}
      <div className="bg-teal-600 px-3 py-2 flex items-center justify-between gap-2">
        <span
          className={`font-mono text-white tracking-wider truncate font-bold ${compact ? 'text-[10px]' : 'text-xs'}`}
        >
          {promo.code}
        </span>

        {showActions && (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Copy */}
            <button
              onClick={handleCopy}
              className={`text-white border border-white/40 rounded-lg transition-all font-semibold ${compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'} ${copied ? 'bg-white/30' : 'hover:bg-white/20'}`}
              aria-label={`Copy code ${promo.code}`}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>

            {/* Claim */}
            {onClaim && (
              <button
                onClick={() => onClaim(promo)}
                className={`bg-white text-teal-700 rounded-lg font-semibold hover:bg-teal-50 transition-colors ${compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'}`}
                aria-label={`Claim offer ${promo.code}`}
              >
                Claim
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

VoucherCard.propTypes = {
  promo: PropTypes.shape({
    _id: PropTypes.string,
    code: PropTypes.string.isRequired,
    discount_type: PropTypes.string.isRequired,
    discount_value: PropTypes.number,
    free_hours_value: PropTypes.number,
    voucher_image: PropTypes.string,
    voucher_image_url: PropTypes.string,
    entity_name: PropTypes.string,
    entity_id: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    apply_to_bookings: PropTypes.bool,
    apply_to_fnb_orders: PropTypes.bool,
    valid_until: PropTypes.string,
    is_active: PropTypes.bool,
  }).isRequired,
  onCopy: PropTypes.func,
  onClaim: PropTypes.func,
  onViewDetails: PropTypes.func,
  showActions: PropTypes.bool,
  compact: PropTypes.bool,
  showImageToggle: PropTypes.bool,
};
