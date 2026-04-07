import { Button } from '../../../features/BookingOverview/ui/button';

const OfferTierManager = ({
  pricingType,
  price,
  enableGroupingOffers,
  onToggle,
  offerTiers,
  onUpdateOfferTier,
  onAddOfferTier,
  onRemoveOfferTier,
  onResetOfferTiers,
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
          disabled={!price}
          checked={enableGroupingOffers}
          onChange={(e) => onToggle(e.target.checked)}
          className="h-4 w-4 accent-[#0d9488]"
        />
        Grouping Offers
      </label>

      {enableGroupingOffers && (
        <div className={cardClass}>
          <div className="space-y-4">
            {offerTiers.map((tier, index) => (
              <div
                key={`offer-tier-${index + 1}`}
                className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"
              >
                <div>
                  <input
                    type="number"
                    min="2"
                    step="1"
                    placeholder="Number of people (min 2)"
                    value={tier.people}
                    onChange={(e) => {
                      let val = e.target.value;

                      if (val === '') {
                        onUpdateOfferTier(index, 'people', '');
                        return;
                      }

                      if (Number(val) < 2) val = 2;

                      onUpdateOfferTier(index, 'people', val);
                    }}
                    onBlur={(e) => {
                      if (Number(e.target.value) < 2) {
                        onUpdateOfferTier(index, 'people', '2');
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === '-' || e.key === 'e') {
                        e.preventDefault();
                      }

                      if (e.key === '1' && (e.target.value === '' || e.target.value === '0')) {
                        e.preventDefault();
                      }
                    }}
                    onPaste={(e) => {
                      const paste = e.clipboardData.getData('text');

                      if (Number(paste) < 2) {
                        e.preventDefault();
                      }
                    }}
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-500">Minimum 2 people required</p>
                </div>

                <div>
                  <input
                    type="number"
                    min="0"
                    max={price || undefined}
                    placeholder={`Price per group (≤ ₹${price})`}
                    value={tier.price}
                    onKeyDown={(e) => {
                      if (e.key === '-' || e.key === 'e') e.preventDefault();
                    }}
                    onChange={(e) => {
                      const basePrice = Number(price);
                      let val = e.target.value;

                      if (val === '') {
                        onUpdateOfferTier(index, 'price', '');
                        return;
                      }

                      if (Number(val) > basePrice) {
                        onUpdateOfferTier(index, 'price', basePrice.toString());
                        return;
                      }

                      onUpdateOfferTier(index, 'price', val);
                    }}
                    className={inputClass}
                  />

                  {price && Number(tier.price) === Number(price) && (
                    <p className="text-xs text-slate-400">Max allowed price</p>
                  )}
                </div>

                {index > 0 ? (
                  <Button
                    type="button"
                    onClick={() => onRemoveOfferTier(index)}
                    className="rounded-2xl border border-red-200 bg-white px-4 py-3 text-red-500 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                ) : (
                  <div />
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <Button
              type="button"
              onClick={onAddOfferTier}
              className="rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
            >
              + Add More
            </Button>

            <Button
              type="button"
              onClick={onResetOfferTiers}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfferTierManager;
