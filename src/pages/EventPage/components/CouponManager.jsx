import CommonDatePicker from '../../../components/CommonDatePicker';
import CommonTimePicker from '../../../components/CommonTimePicker';
import { Button } from '../../../features/BookingOverview/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../features/BookingOverview/ui/select';

const CouponManager = ({
  pricingType,
  enableCoupons,
  onToggle,
  coupons,
  price,
  eventDate,
  onUpdateCoupon,
  onAddCoupon,
  onRemoveCoupon,
  today,
  inputClass,
  cardClass,
}) => {
  if (pricingType !== 'Paid') {
    return null;
  }

  return (
    <div className="md:col-span-2 space-y-4">
      <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
        <input
          type="checkbox"
          checked={enableCoupons}
          onChange={(e) => onToggle(e.target.checked)}
          className="h-4 w-4 accent-[#0d9488]"
        />
        Create Coupon Codes
      </label>

      {enableCoupons && (
        <div className="space-y-4">
          {coupons.map((coupon, index) => {
            const isExpired = Boolean(coupon.expiryDate && coupon.expiryDate < today);

            return (
              <div
                key={`coupon-${index + 1}`}
                className={`${cardClass} ${isExpired ? 'opacity-70' : ''}`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Coupon {index + 1}{' '}
                    {isExpired && <span className="text-red-500 text-xs ml-2">(Expired)</span>}
                  </h3>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => onRemoveCoupon(index)}
                      className="text-sm font-medium text-red-500"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label
                      htmlFor={`coupon-code-${index}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Coupon Code
                    </label>
                    <input
                      id={`coupon-code-${index}`}
                      type="text"
                      value={coupon.code}
                      disabled={isExpired}
                      onChange={(e) => onUpdateCoupon(index, 'code', e.target.value)}
                      placeholder="E.g. INDULGE100"
                      className={`${inputClass} ${isExpired ? 'bg-slate-100 cursor-not-allowed opacity-70' : ''}`}
                    />
                  </div>

                  <div>
                    <span className="mb-2 block text-sm font-medium text-slate-700">
                      Discount Type
                    </span>
                    <Select
                      value={coupon.discountType}
                      disabled={isExpired}
                      onValueChange={(value) => {
                        onUpdateCoupon(index, 'discountType', value);
                        const limit = value === 'Value' ? Number(price || 0) : 100;
                        if (Number(coupon.discountValue || 0) > limit) {
                          onUpdateCoupon(index, 'discountValue', limit.toString());
                        }
                      }}
                      variant="modern"
                    >
                      <SelectTrigger
                        className={`${inputClass} ${isExpired ? 'bg-slate-100 cursor-not-allowed opacity-70' : ''}`}
                      >
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Percentage">Percentage</SelectItem>
                        <SelectItem value="Value">Value</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label
                      htmlFor={`coupon-discount-value-${index}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Discount Value
                    </label>
                    <input
                      id={`coupon-discount-value-${index}`}
                      type="number"
                      min="0"
                      max={coupon.discountType === 'Value' ? (price || undefined) : 100}
                      value={coupon.discountValue}
                      disabled={isExpired}
                      onChange={(e) => {
                        const basePrice = Number(price);
                        let val = e.target.value;

                        const limit = coupon.discountType === 'Value' ? basePrice : 100;
                        if (Number(val) > limit) {
                          val = limit;
                        }

                        onUpdateCoupon(index, 'discountValue', val);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === '-' || e.key === 'e') e.preventDefault();
                      }}
                      className={`${inputClass} ${isExpired ? 'bg-slate-100 cursor-not-allowed opacity-70' : ''}`}
                    />
                    {coupon.discountType === 'Percentage'
                      ? Number(coupon.discountValue) > 100 && (
                          <p className="mt-1 text-xs text-red-500">Cannot exceed 100%</p>
                        )
                      : Number(coupon.discountValue) > Number(price) && (
                          <p className="mt-1 text-xs text-red-500">Cannot exceed ₹{price}</p>
                        )}
                  </div>

                  <div>
                    <label
                      htmlFor={`coupon-max-total-uses-${index}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Max Total Uses
                    </label>
                    <input
                      id={`coupon-max-total-uses-${index}`}
                      type="number"
                      min="1"
                      value={coupon.maxTotalUses}
                      disabled={isExpired}
                      onChange={(e) => onUpdateCoupon(index, 'maxTotalUses', e.target.value)}
                      placeholder="Leave empty for unlimited"
                      className={`${inputClass} ${isExpired ? 'bg-slate-100 cursor-not-allowed opacity-70' : ''}`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`coupon-max-uses-per-user-${index}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Max Uses Per User
                    </label>
                    <input
                      id={`coupon-max-uses-per-user-${index}`}
                      type="number"
                      min="1"
                      value={coupon.maxUsesPerUser}
                      disabled={isExpired}
                      onChange={(e) => onUpdateCoupon(index, 'maxUsesPerUser', e.target.value)}
                      placeholder="1"
                      className={`${inputClass} ${isExpired ? 'bg-slate-100 cursor-not-allowed opacity-70' : ''}`}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-slate-700">
                      Expiry Date & Time (Optional)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                        <CommonDatePicker
                          key={coupon.expiryDate || `empty-${index}`}
                          value={coupon.expiryDate || null}
                          minDate={today}
                          maxDate={eventDate || null}
                          theme="light"
                          onChange={(value) => onUpdateCoupon(index, 'expiryDate', value)}
                        />
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                        <CommonTimePicker
                          variant="v2"
                          value={coupon.expiryTime || '23:59'}
                          theme="light"
                          onChange={(value) => onUpdateCoupon(index, 'expiryTime', value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label
                      className={`flex items-center gap-3 text-sm font-medium ${isExpired ? 'text-slate-400' : 'text-slate-700'}`}
                    >
                      <input
                        type="checkbox"
                        checked={coupon.isActive}
                        disabled={isExpired}
                        onChange={(e) => onUpdateCoupon(index, 'isActive', e.target.checked)}
                        className={`h-4 w-4 accent-[#0d9488] ${isExpired ? 'cursor-not-allowed opacity-50' : ''}`}
                      />
                      Coupon is active
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label
                      className={`flex items-center gap-3 text-sm font-medium ${isExpired ? 'text-slate-400' : 'text-slate-700'}`}
                    >
                      <input
                        type="checkbox"
                        checked={coupon.isHidden}
                        disabled={isExpired}
                        onChange={(e) => onUpdateCoupon(index, 'isHidden', e.target.checked)}
                        className={`h-4 w-4 accent-[#0d9488] ${isExpired ? 'cursor-not-allowed opacity-50' : ''}`}
                      />
                      Hidden (Exclusive Coupon)
                    </label>
                  </div>
                </div>
              </div>
            );
          })}

          <Button
            type="button"
            onClick={onAddCoupon}
            className="rounded-2xl border border-[#0d9488]/20 bg-[#0d9488] px-4 py-2 text-[#fff] "
          >
            + Add Coupon Code
          </Button>
        </div>
      )}
    </div>
  );
};

export default CouponManager;
