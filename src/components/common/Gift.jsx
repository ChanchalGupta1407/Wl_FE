import { useState } from 'react';
import DashboardHeader from '../DashboardHeader';
import { useGetPromoCodesQuery } from '../../store/services/promoCodeApi';
import Loading from '../Loading';
import Icon from '../Icon/Icon';

function GiftVoucherCard({ voucher, onViewDetails }) {
  const discountLabel =
    voucher.discount ||
    (voucher.discount_type === 'percentage'
      ? `${voucher.discount_value}% OFF`
      : voucher.discount_value
        ? `Flat ${voucher.discount_value} OFF`
        : 'Discount');

  const validUntil =
    voucher.valid_until || voucher.validUntil
      ? new Date(voucher.valid_until || voucher.validUntil).toLocaleDateString()
      : 'No expiry';

  return (
    <div className="relative bg-white rounded-xl shadow-md hover:shadow-lg overflow-hidden transition-all duration-300 hover:scale-[1.02] w-full border border-gray-100 flex flex-col">
      {(voucher.voucher_image_url || voucher.voucher_image) ? (
        <div className="h-32 w-full bg-gray-50 overflow-hidden relative">
          <img 
            src={voucher.voucher_image_url || voucher.voucher_image} 
            alt={voucher.code} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      ) : (
        <div className="absolute top-0 left-0 w-full h-1.5 bg-[#0d9488]" />
      )}

      <div className="p-4 flex-grow">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-800 mb-0.5 leading-tight break-words">
              {voucher.code}
            </h3>
            <p className="text-xs text-gray-500 font-medium line-clamp-1">
              {voucher.entity_name || (voucher.entity_id && voucher.entity_id.name) || ''}
            </p>
          </div>

          <button
            onClick={() => onViewDetails(voucher)}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-[#0d9488] shadow-sm hover:bg-opacity-90 transition-colors"
            aria-label="View details"
          >
            <Icon name="EyeOutLIneWhite" alt="View details" className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-3">
          <div className="text-base sm:text-lg lg:text-xl font-bold text-[#0d9488] mb-1">{discountLabel}</div>
          <p className="text-xs sm:text-xs text-gray-600 line-clamp-2">
            {voucher.message || voucher.description || ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2 items-center mb-3">
          {voucher.apply_to_bookings && (
            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] sm:text-[10px] font-medium border border-blue-100 whitespace-nowrap">
                Applies to bookings
            </span>
          )}

          {voucher.apply_to_fnb_orders && (
            <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded text-[9px] sm:text-[10px] font-medium border border-amber-100 whitespace-nowrap">
               Applies to F&B orders
            </span>
          )}
        </div>

        <div className="flex justify-between items-center text-xs text-gray-500 border-t border-gray-100 pt-3 gap-2">
          <span className="text-[11px] sm:text-xs truncate">Valid until {validUntil}</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-medium whitespace-nowrap ${
              (voucher.valid_until || voucher.validUntil) && new Date(voucher.valid_until || voucher.validUntil) < new Date()
                ? 'bg-red-100 text-red-700'
                : voucher.is_active
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'
            }`}
          >
            {(voucher.valid_until || voucher.validUntil) && new Date(voucher.valid_until || voucher.validUntil) < new Date()
              ? 'Expired'
              : voucher.is_active
                ? 'Active'
                : 'Inactive'}
          </span>
        </div>
      </div>

      <div className="h-10 bg-[#0d9488] flex items-center justify-center px-2">
        <span className="text-xs sm:text-sm font-mono text-white tracking-wider truncate">CODE: {voucher.code}</span>
      </div>
    </div>
  );
}

/* =========================
   VoucherModal
========================= */
function VoucherModal({ voucher, onClose }) {
  if (!voucher) return null;
  const validUntil =
    voucher.valid_until || voucher.validUntil
      ? new Date(voucher.valid_until || voucher.validUntil).toLocaleString()
      : 'No expiry';

  const discountLabel =
    voucher.discount ||
    (voucher.discount_type === 'percentage'
      ? `${voucher.discount_value}% off`
      : voucher.discount_value
        ? `Flat ${voucher.discount_value} off`
        : 'Discount');

  const terms = [];
  if (voucher.max_uses) terms.push(`Max uses: ${voucher.max_uses}`);
  if (voucher.current_uses !== undefined) terms.push(`Used: ${voucher.current_uses}`);
  if (voucher.apply_to_bookings) terms.push('Applies to bookings');
  if (voucher.apply_to_fnb_orders) terms.push('Applies to F&B orders');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div  className="absolute inset-0 bg-black/50 cursor-pointer" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md sm:max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
        >
          <Icon name="Close" alt="Close" className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>

        <div className="h-2 sm:h-3 bg-gradient-to-r bg-[#0d9488]" />

        <div className="p-4 sm:p-8">
          <div className="flex gap-2 sm:gap-4 mb-4 items-start sm:mb-6">
            <div className="p-2 sm:p-3 bg-[#0d9488] rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon name="GiftWhite" alt="Gift" className="w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-800 break-words">
                {voucher.title || voucher.code}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 line-clamp-1">{voucher.subtitle || voucher.entity_name || ''}</p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-3 sm:p-6 mb-4 sm:mb-6 text-center">
            {voucher.voucher_image || voucher.voucher_image_url ? (
              <div className="relative">
                <img
                  src={voucher.voucher_image || voucher.voucher_image_url}
                  alt="voucher"
                  className="mx-auto max-h-[25vh] sm:max-h-[50vh] lg:max-h-[60vh] w-auto object-contain rounded-md"
                />
              </div>
            ) : (
              <div className="text-gray-600 text-sm">No voucher image available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Gift() {
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  const { data: promoData, isLoading, isError } = useGetPromoCodesQuery();

  const promoList = Array.isArray(promoData?.data) ? promoData.data : [];

  const listToShow = promoList.filter(
    (voucher) => !voucher.apply_to_events && !voucher.event_id
  );

  return (
    <>
      <DashboardHeader title="Gift Vouchers & Offers" />
      <div className="min-h-screen bg-gray-50 pt-10 pb-6 lg:pt-6 lg:pb-12 px-2 sm:px-4">
        <div className="max-w-7xl mx-auto">
          {isLoading && (
            <div className="mb-4 text-sm text-gray-500">
              <Loading />
            </div>
          )}
          {isError && <div className="mb-4 text-sm text-red-500">Failed to load promo codes.</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {listToShow.map((voucher) => (
              <GiftVoucherCard
                key={voucher._id || voucher.id || voucher.code}
                voucher={voucher}
                onViewDetails={setSelectedVoucher}
              />
            ))}
          </div>
        </div>

        {selectedVoucher && (
          <VoucherModal voucher={selectedVoucher} onClose={() => setSelectedVoucher(null)} />
        )}
      </div>
    </>
  );
}
