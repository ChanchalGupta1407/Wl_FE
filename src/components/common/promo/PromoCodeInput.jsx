import PropTypes from 'prop-types';

/**
 * PromoCodeInput — shared promo code entry row.
 * Used in BookingModal and EventBookingConfirmPage.
 *
 * Props:
 *  - value         {string}   Current code text
 *  - onChange      {fn}       (value: string) => void
 *  - onApply       {fn}       () => void — triggered by button or Enter key
 *  - onRemove      {fn}       () => void — removes applied promo
 *  - error         {string}   Inline error message
 *  - appliedPromo  {object}   Applied promo object (shows success state)
 *  - isLoading     {boolean}  Shows loading state on Apply button
 *  - disabled      {boolean}  Disables the entire input
 *  - placeholder   {string}   Input placeholder
 */
export default function PromoCodeInput({
  value = '',
  onChange,
  onApply,
  onRemove,
  error,
  appliedPromo,
  isLoading = false,
  disabled = false,
  placeholder = 'Enter promo code',
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !appliedPromo) {
      e.preventDefault();
      onApply?.();
    }
  };

  // ── Applied state ─────────────────────────────────────────────────────────
  if (appliedPromo) {
    return (
      <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 animate-in fade-in duration-200">
        <span className="text-teal-600 text-sm">✓</span>
        <span className="flex-1 font-mono font-bold text-teal-700 text-sm tracking-wider">
          {appliedPromo.promo_code || appliedPromo.code}
        </span>
        <span className="text-xs text-teal-600 font-semibold bg-teal-100 px-2 py-0.5 rounded-full">
          Applied
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-gray-400 hover:text-red-500 transition-colors ml-1 text-xs font-semibold"
            aria-label="Remove promo code"
          >
            ✕ Remove
          </button>
        )}
      </div>
    );
  }

  // ── Entry state ───────────────────────────────────────────────────────────
  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value.toUpperCase())}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          placeholder={placeholder}
          aria-label="Promo code input"
          className={`flex-1 border rounded-xl px-4 py-2.5 text-sm font-mono tracking-wider outline-none transition-all
            ${error
              ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-200'
              : 'border-gray-200 bg-white focus:ring-2 focus:ring-teal-300 focus:border-teal-400'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            uppercase`}
        />
        <button
          type="button"
          onClick={() => onApply?.()}
          disabled={!value.trim() || isLoading || disabled}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white text-sm font-semibold rounded-xl transition-all disabled:cursor-not-allowed flex items-center gap-1.5 flex-shrink-0"
          aria-label="Apply promo code"
        >
          {isLoading ? (
            <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Apply'
          )}
        </button>
      </div>

      {/* Inline error */}
      {error && (
        <p className="text-xs text-red-500 font-medium px-1 animate-in fade-in duration-150">
          {error}
        </p>
      )}
    </div>
  );
}

PromoCodeInput.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onApply: PropTypes.func,
  onRemove: PropTypes.func,
  error: PropTypes.string,
  appliedPromo: PropTypes.shape({
    promo_code: PropTypes.string,
    code: PropTypes.string,
  }),
  isLoading: PropTypes.bool,
  disabled: PropTypes.bool,
  placeholder: PropTypes.string,
};
