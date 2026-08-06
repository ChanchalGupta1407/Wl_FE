import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../features/BookingOverview/ui/select';

const selectTriggerClass =
  'w-full rounded-2xl border !border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition hover:border-[#0d9488] focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15';

const PricingSection = ({ pricingType, price, onPricingTypeChange, onPriceChange, inputClass, hideBasePrice }) => (
  <>
    <div>
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        Pricing Type <span className="text-red-500">*</span>
      </span>
      <Select value={pricingType} onValueChange={onPricingTypeChange} variant="modern">
        <SelectTrigger className={selectTriggerClass}>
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
        <label htmlFor="event-price" className="mb-2 block text-sm font-semibold text-slate-700">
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
          <p className="mt-1 text-xs text-slate-500">All offers & discounts must be ≤ ₹{price}</p>
        )}
      </div>
    )}
  </>
);

export default PricingSection;
