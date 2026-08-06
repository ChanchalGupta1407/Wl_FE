import { Button } from '../../../features/BookingOverview/ui/button';
import { FiTrash2, FiPlus } from 'react-icons/fi';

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
      { categoryName: '', price: '', groupingOffers: [] }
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

  const handleAddGroupingOffer = (tierIndex) => {
    const updated = [...ticketTiers];
    const currentOffers = updated[tierIndex].groupingOffers || [];
    updated[tierIndex] = {
      ...updated[tierIndex],
      groupingOffers: [...currentOffers, { people: '2', price: '' }]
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
      <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
        <input
          type="checkbox"
          disabled={disabled}
          checked={enableGroupingOffers}
          onChange={(e) => onToggleGrouping(e.target.checked)}
          className="h-4 w-4 accent-[#0d9488]"
        />
        Enable Custom Ticket Categories & Grouping Offers
      </label>

      {enableGroupingOffers && (
        <div className="space-y-6">
          {ticketTiers.map((tier, tierIndex) => (
            <div key={`tier-${tierIndex}`} className={cardClass}>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-slate-700">Ticket Tier {tierIndex + 1}</h4>
                {ticketTiers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTier(tierIndex)}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    <span>Delete Tier</span>
                  </button>
                )}
              </div>
              
              <div className="grid gap-4 md:grid-cols-2 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category Name (e.g. VIP, General)</label>
                  <input
                    type="text"
                    placeholder="Category Name"
                    value={tier.categoryName}
                    onChange={(e) => handleUpdateTier(tierIndex, 'categoryName', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Base Price per seat (₹)</label>
                  <input
                    type="number"
                    min="0"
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

              <div className="border-t border-slate-100 pt-4 mt-2">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="text-sm font-medium text-slate-600">Grouping Offers for {tier.categoryName || `Tier ${tierIndex+1}`}</h5>
                </div>
                
                <div className="space-y-3">
                  {(tier.groupingOffers || []).map((offer, offerIndex) => (
                    <div key={`offer-${tierIndex}-${offerIndex}`} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                      <div>
                        <input
                          type="number"
                          min="2"
                          placeholder="Number of people"
                          value={offer.people}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (val !== '' && Number(val) < 2) val = '2';
                            handleUpdateGroupingOffer(tierIndex, offerIndex, 'people', val);
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          min="0"
                          max={tier.price || undefined}
                          placeholder={`Price (≤ ₹${tier.price || 0})`}
                          value={offer.price}
                          onChange={(e) => handleUpdateGroupingOffer(tierIndex, offerIndex, 'price', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveGroupingOffer(tierIndex, offerIndex)}
                        className="flex items-center justify-center h-[42px] w-[42px] rounded-xl border border-transparent text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Remove Offer"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleAddGroupingOffer(tierIndex)}
                    className="w-full border-dashed text-[#0d9488] hover:bg-teal-50"
                  >
                    <FiPlus className="w-4 h-4 mr-2" />
                    Add Group Offer
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={handleAddTier}
            className="w-full border-dashed text-[#0d9488] hover:bg-teal-50"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Another Ticket Tier
          </Button>
        </div>
      )}
    </div>
  );
};

export default TicketTierManager;
