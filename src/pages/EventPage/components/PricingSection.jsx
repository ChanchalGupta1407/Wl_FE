import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../features/BookingOverview/ui/select';
import { labelClass, selectTriggerClass } from './formTokens';

const PricingSection = ({
  pricingType,
  price,
  onPricingTypeChange,
  onPriceChange,
  inputClass,
  hideBasePrice,
}) => (
  <>
    <div>
      <span id="event-pricing-type-label" className={labelClass}>
        Pricing Type <span className="text-red-500">*</span>
      </span>
      <Select value={pricingType} onValueChange={onPricingTypeChange} variant="modern">
        {/* The visible label is a <span>, so point the trigger at it for assistive tech. */}
        <SelectTrigger className={selectTriggerClass} aria-labelledby="event-pricing-type-label">
          <SelectValue placeholder="Select pricing type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Free">Free</SelectItem>
          <SelectItem value="Paid">Paid</SelectItem>
        </SelectContent>
      </Select>
    </div>

    {!hideBasePrice && (
      <div>
        <label htmlFor="event-price" className={labelClass}>
          Price {pricingType === 'Paid' && <span className="text-red-500">*</span>}
        </label>
        <input
          id="event-price"
          type="number"
          name="price"
          min="0"
          disabled={pricingType === 'Free'}
          value={pricingType === 'Free' ? 0 : price}
          onChange={onPriceChange}
          onKeyDown={(e) => {
            if (e.key === '-' || e.key === 'e') e.preventDefault();
          }}
          className={`${inputClass} ${pricingType === 'Free' ? 'cursor-not-allowed bg-slate-100' : ''}`}
        />
        {Number(price) > 0 && (
          <p className="mt-1 text-xs text-slate-500">
            Group offer prices must be ≤ ₹{price} per seat. Coupons apply to the booking total.
          </p>
        )}
      </div>
    )}
  </>
);

export default PricingSection;
