import { Button } from '../../../features/BookingOverview/ui/button';
import { FiTrash2, FiPlus, FiTag } from 'react-icons/fi';
import { labelClass, helpTextClass } from './formTokens';
import { normalizeGroupingOfferPricePerSeat } from '../eventPageUtils';

const TicketTierManager = ({
  pricingType,
  enableGroupingOffers,
  onToggleGrouping,
  ticketTiers,
  onUpdateTicketTiers,
  inputClass,
  cardClass,
  disabled,
}) => {
  if (pricingType !== 'Paid') {
    return null;
  }

  const handleAddTier = () => {
    onUpdateTicketTiers([
      ...ticketTiers,
      { categoryName: '', price: '', description: '', perks: [], groupingOffers: [] },
    ]);
  };

  const handleRemoveTier = (index) => {
    onUpdateTicketTiers(ticketTiers.filter((_, i) => i !== index));
  };

  const handleUpdateTier = (index, field, value) => {
    const updated = [...ticketTiers];
    updated[index] = { ...updated[index], [field]: value };
    onUpdateTicketTiers(updated);
  };

  const handleAddPerk = (tierIndex) => {
    const updated = [...ticketTiers];
    const currentPerks = updated[tierIndex].perks || [];
    updated[tierIndex] = { ...updated[tierIndex], perks: [...currentPerks, ''] };
    onUpdateTicketTiers(updated);
  };

  const handleRemovePerk = (tierIndex, perkIndex) => {
    const updated = [...ticketTiers];
    const currentPerks = [...(updated[tierIndex].perks || [])];
    currentPerks.splice(perkIndex, 1);
    updated[tierIndex] = { ...updated[tierIndex], perks: currentPerks };
    onUpdateTicketTiers(updated);
  };

  const handleUpdatePerk = (tierIndex, perkIndex, value) => {
    const updated = [...ticketTiers];
    const currentPerks = [...(updated[tierIndex].perks || [])];
    currentPerks[perkIndex] = value;
    updated[tierIndex] = { ...updated[tierIndex], perks: currentPerks };
    onUpdateTicketTiers(updated);
  };

  const handleAddGroupingOffer = (tierIndex) => {
    const updated = [...ticketTiers];
    const currentOffers = updated[tierIndex].groupingOffers || [];
    updated[tierIndex] = {
      ...updated[tierIndex],
      groupingOffers: [...currentOffers, { people: '2', price: '' }],
    };
    onUpdateTicketTiers(updated);
  };

  const handleRemoveGroupingOffer = (tierIndex, offerIndex) => {
    const updated = [...ticketTiers];
    const currentOffers = [...(updated[tierIndex].groupingOffers || [])];
    currentOffers.splice(offerIndex, 1);
    updated[tierIndex] = { ...updated[tierIndex], groupingOffers: currentOffers };
    onUpdateTicketTiers(updated);
  };

  const handleUpdateGroupingOffer = (tierIndex, offerIndex, field, value) => {
    const updated = [...ticketTiers];
    const currentOffers = [...(updated[tierIndex].groupingOffers || [])];
    currentOffers[offerIndex] = { ...currentOffers[offerIndex], [field]: value };
    updated[tierIndex] = { ...updated[tierIndex], groupingOffers: currentOffers };
    onUpdateTicketTiers(updated);
  };

  return (
    <div className="md:col-span-2 space-y-6">
      <div>
        <label
          className={`flex items-center gap-3 text-sm sm:text-base font-semibold ${
            disabled ? 'cursor-not-allowed text-slate-400' : 'text-slate-700'
          }`}
        >
          <input
            type="checkbox"
            disabled={disabled}
            checked={enableGroupingOffers}
            onChange={(e) => onToggleGrouping(e.target.checked)}
            aria-describedby={disabled ? 'tier-toggle-help' : undefined}
            className="h-5 w-5 shrink-0 accent-[#0d9488] disabled:cursor-not-allowed"
          />
          Enable Custom Ticket Categories &amp; Grouping Offers
        </label>
        {disabled && (
          <p id="tier-toggle-help" className="mt-1.5 text-xs text-slate-500">
            Not available for invite-only events.
          </p>
        )}
      </div>

      {enableGroupingOffers && (
        <div className="space-y-6">
          {ticketTiers.map((tier, tierIndex) => {
            const tierName = tier.categoryName?.trim();
            const tierPrice = Number(tier.price) || 0;
            const hasBasePrice = tierPrice > 0;
            const offers = tier.groupingOffers || [];

            return (
              <div key={`tier-${tierIndex}`} className={cardClass}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  {/* Names the tier by what the host actually typed, so the group offers below it
                      are unambiguously attributable to a category. */}
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#ccfbf1] px-3 py-1.5 text-sm font-semibold text-[#134e4a]">
                    <FiTag className="h-4 w-4" aria-hidden="true" />
                    {tierName || `Ticket Tier ${tierIndex + 1}`}
                    {hasBasePrice && <span className="font-bold">· ₹{tierPrice}</span>}
                  </span>
                  {ticketTiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTier(tierIndex)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <FiTrash2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Delete
                        <span className="sr-only"> ticket tier {tierName || tierIndex + 1}</span>
                      </span>
                    </button>
                  )}
                </div>

                <div className="mb-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor={`tier-${tierIndex}-name`} className={labelClass}>
                      Category Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id={`tier-${tierIndex}-name`}
                      type="text"
                      placeholder="e.g. VIP, General"
                      value={tier.categoryName}
                      onChange={(e) => handleUpdateTier(tierIndex, 'categoryName', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`tier-${tierIndex}-price`} className={labelClass}>
                      Base Price per seat (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id={`tier-${tierIndex}-price`}
                      type="number"
                      min="0"
                      inputMode="numeric"
                      placeholder="Base Price"
                      value={tier.price}
                      onChange={(e) => handleUpdateTier(tierIndex, 'price', e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === '-' || e.key === 'e') e.preventDefault();
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor={`tier-${tierIndex}-description`} className={labelClass}>
                    Description (optional)
                  </label>
                  <textarea
                    id={`tier-${tierIndex}-description`}
                    rows={2}
                    placeholder="e.g. Enjoy a premium standing experience inside the exclusive Fanpit area with a much closer view of the stage and artist."
                    value={tier.description || ''}
                    onChange={(e) => handleUpdateTier(tierIndex, 'description', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className={labelClass}>What&apos;s included (optional)</span>
                  </div>
                  <div className="space-y-2">
                    {(tier.perks || []).map((perk, perkIndex) => (
                      <div key={`perk-${tierIndex}-${perkIndex}`} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Entry for 1 Person"
                          value={perk}
                          onChange={(e) => handleUpdatePerk(tierIndex, perkIndex, e.target.value)}
                          className={`flex-1 ${inputClass}`}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePerk(tierIndex, perkIndex)}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <FiTrash2 className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">Remove benefit</span>
                        </button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="touch"
                      onClick={() => handleAddPerk(tierIndex)}
                      className="w-full border-dashed text-[#0d9488] hover:bg-teal-50"
                    >
                      <FiPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                      Add Benefit
                    </Button>
                  </div>
                </div>

                {/* Indented rail: makes it visually unambiguous that these offers belong to the
                    category above, rather than to the event as a whole. */}
                <div className="mt-2 border-t border-slate-200 pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h5 className="text-sm font-semibold text-slate-700">
                      Group offers for {tierName || `Tier ${tierIndex + 1}`}
                    </h5>
                  </div>

                  <div className="space-y-4 md:border-l-2 md:border-teal-200 md:pl-4">
                    {offers.length === 0 && (
                      <p className={helpTextClass}>
                        Optional: lower price per seat for larger groups. Enter{' '}
                        <strong>price per person</strong> or the <strong>full group total</strong>{' '}
                        (e.g. 1050 for 3 people at ₹350 each — we convert automatically).
                      </p>
                    )}

                    {offers.map((offer, offerIndex) => {
                      const rawOfferPrice = Number(offer.price) || 0;
                      const offerPrice = hasBasePrice
                        ? normalizeGroupingOfferPricePerSeat(
                            rawOfferPrice,
                            offer.people,
                            tier.price,
                          )
                        : rawOfferPrice;
                      const saving = hasBasePrice && offerPrice > 0 ? tierPrice - offerPrice : 0;

                      return (
                        <div
                          key={`offer-${tierIndex}-${offerIndex}`}
                          className="rounded-xl border border-slate-200 bg-white p-3"
                        >
                          <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                            <div>
                              <label
                                htmlFor={`tier-${tierIndex}-offer-${offerIndex}-people`}
                                className="mb-1.5 block text-xs font-semibold text-slate-600"
                              >
                                Number of people
                              </label>
                              <input
                                id={`tier-${tierIndex}-offer-${offerIndex}-people`}
                                type="number"
                                min="2"
                                inputMode="numeric"
                                placeholder="2"
                                value={offer.people}
                                // Clamp on blur, never on change: clamping mid-keystroke rewrote a
                                // leading "1" to "2", making every group size from 10-19 impossible
                                // to type (and the number spinners are stripped globally).
                                onChange={(e) =>
                                  handleUpdateGroupingOffer(
                                    tierIndex,
                                    offerIndex,
                                    'people',
                                    e.target.value,
                                  )
                                }
                                onBlur={(e) => {
                                  if (e.target.value !== '' && Number(e.target.value) < 2) {
                                    handleUpdateGroupingOffer(tierIndex, offerIndex, 'people', '2');
                                  }
                                }}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`tier-${tierIndex}-offer-${offerIndex}-price`}
                                className="mb-1.5 block text-xs font-semibold text-slate-600"
                              >
                                Price per seat or group total (₹)
                              </label>
                              <input
                                id={`tier-${tierIndex}-offer-${offerIndex}-price`}
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder={
                                  hasBasePrice
                                    ? `e.g. ${tierPrice} per seat or ${tierPrice * (Number(offer.people) || 2)} total`
                                    : 'Price'
                                }
                                value={offer.price}
                                onChange={(e) =>
                                  handleUpdateGroupingOffer(
                                    tierIndex,
                                    offerIndex,
                                    'price',
                                    e.target.value,
                                  )
                                }
                                className={inputClass}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveGroupingOffer(tierIndex, offerIndex)}
                              className="flex h-11 w-full items-center justify-center gap-2 self-end rounded-xl border border-transparent text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 md:w-11"
                            >
                              <FiTrash2 className="h-5 w-5" aria-hidden="true" />
                              <span className="md:sr-only">Remove offer</span>
                            </button>
                          </div>

                          {saving > 0 && (
                            <p className="mt-2 text-xs font-medium text-[#0d9488]">
                              Saves ₹{saving} per seat for {offer.people || 2}+ people
                              {rawOfferPrice > tierPrice && rawOfferPrice !== offerPrice && (
                                <span className="text-slate-500">
                                  {' '}
                                  (₹{rawOfferPrice} total → ₹{offerPrice}/seat)
                                </span>
                              )}
                            </p>
                          )}
                          {rawOfferPrice > tierPrice &&
                            offer.people &&
                            rawOfferPrice / Number(offer.people) > tierPrice && (
                              <p className="mt-2 text-xs font-medium text-amber-700">
                                Total ÷ people must be ≤ base price (₹{tierPrice}) per seat.
                              </p>
                            )}
                        </div>
                      );
                    })}

                    <Button
                      type="button"
                      variant="outline"
                      size="touch"
                      disabled={!hasBasePrice}
                      title={hasBasePrice ? undefined : 'Set a base price for this category first'}
                      onClick={() => handleAddGroupingOffer(tierIndex)}
                      className="w-full border-dashed text-[#0d9488] hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <FiPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                      Add Group Offer
                    </Button>
                    {!hasBasePrice && (
                      <p className={helpTextClass}>
                        Set a base price above before adding group offers — an offer has to be
                        cheaper than the base price.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={handleAddTier}
            className="w-full border-dashed text-[#0d9488] hover:bg-teal-50"
          >
            <FiPlus className="mr-2 h-4 w-4" aria-hidden="true" />
            {ticketTiers.length ? 'Add Another Ticket Tier' : 'Add Your First Ticket Tier'}
          </Button>
        </div>
      )}
    </div>
  );
};

export default TicketTierManager;
