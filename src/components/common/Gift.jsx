import { useState } from 'react';
import DashboardHeader from '../DashboardHeader';
import { useGetPublicPromoCodesQuery } from '../../store/services/promoCodeApi';
import Loading from '../Loading';
import { VoucherCard } from './promo';
import Icon from '../Icon/Icon';

/* =========================
   VoucherDetailModal — full-screen detail popup
========================= */
function VoucherDetailModal({ voucher, onClose }) {
  if (!voucher) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/50 cursor-pointer" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md sm:max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 rounded-full hover:bg-gray-100 transition-colors z-10"
          aria-label="Close voucher details"
        >
          <Icon name="Close" alt="Close" className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>

        <div className="h-2 sm:h-3 bg-gradient-to-r from-teal-500 to-teal-400" />

        <div className="p-4 sm:p-8">
          <div className="flex gap-2 sm:gap-4 mb-4 items-start sm:mb-6">
            <div className="p-2 sm:p-3 bg-teal-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon name="GiftWhite" alt="Gift" className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-800 break-words">
                {voucher.code}
              </h2>
              <p className="text-sm text-gray-500">
                {voucher.entity_name ||
                  (voucher.entity_id && typeof voucher.entity_id === 'object'
                    ? voucher.entity_id.name
                    : '') ||
                  ''}
              </p>
            </div>
          </div>

          {(voucher.voucher_image || voucher.voucher_image_url) && (
            <div className="bg-blue-50 rounded-xl p-3 sm:p-6 mb-4 sm:mb-6 text-center">
              <img
                src={voucher.voucher_image || voucher.voucher_image_url}
                alt="voucher"
                className="mx-auto max-h-[25vh] sm:max-h-[50vh] w-auto object-contain rounded-md"
              />
            </div>
          )}

          <div className="text-sm text-gray-600 space-y-2">
            {voucher.max_uses > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-400">Total uses allowed</span>
                <span className="font-medium">{voucher.max_uses}</span>
              </div>
            )}
            {voucher.current_uses !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-400">Used so far</span>
                <span className="font-medium">{voucher.current_uses}</span>
              </div>
            )}
            {voucher.apply_to_bookings && (
              <div className="px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 text-xs font-medium">
                ✓ Applies to workspace bookings
              </div>
            )}
            {voucher.apply_to_fnb_orders && (
              <div className="px-3 py-2 bg-amber-50 border border-amber-100 rounded-lg text-amber-700 text-xs font-medium">
                ✓ Applies to F&B orders
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================
   Gift — main voucher gallery page
========================= */
export default function Gift() {
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  const { data: promoData, isLoading, isError } = useGetPublicPromoCodesQuery();

  const promoList = Array.isArray(promoData?.data) ? promoData.data : [];

  // Filter out event-specific promos
  const listToShow = promoList.filter(
    (voucher) => !voucher.apply_to_events && !voucher.event_id,
  );

  return (
    <>
      <DashboardHeader title="Gift Vouchers & Offers" />
      <div className="min-h-screen bg-gray-50 pt-10 pb-6 lg:pt-6 lg:pb-12 px-2 sm:px-4">
        <div className="max-w-7xl mx-auto">
          {isLoading && (
            <div className="mb-4">
              <Loading />
            </div>
          )}
          {isError && (
            <div className="mb-4 text-sm text-red-500">Failed to load promo codes.</div>
          )}

          {!isLoading && !isError && listToShow.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-medium">No vouchers available right now.</p>
              <p className="text-sm mt-1">Check back soon for exciting offers!</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {listToShow.map((voucher) => (
              <VoucherCard
                key={voucher._id || voucher.id || voucher.code}
                promo={voucher}
                onViewDetails={setSelectedVoucher}
                onCopy={(code) => {
                  // optional: show a toast
                  console.info(`[Gift] Copied code: ${code}`);
                }}
              />
            ))}
          </div>
        </div>

        {selectedVoucher && (
          <VoucherDetailModal
            voucher={selectedVoucher}
            onClose={() => setSelectedVoucher(null)}
          />
        )}
      </div>
    </>
  );
}
