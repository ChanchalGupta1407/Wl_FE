import React from 'react';
import { Button } from '@/features/BookingOverview/ui/button';
import Icon from '@/components/Icon/Icon';
import WL_Logo from 'src/assets/WL_Logo.webp';

const BookingDetailsModal = ({ booking, onClose }) => {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-end sm:items-center z-50 sm:py-6 md:py-10 p-4">
      <div className="bg-white w-full sm:w-[500px] max-w-lg h-auto max-h-[90vh] shadow-2xl overflow-y-auto relative rounded-t-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 border-b px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src={WL_Logo}
              alt="Logo"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-md flex-shrink-0"
            />
            <h2 className="text-base sm:text-lg font-semibold truncate">Booking Details</h2>
          </div>

          <button className="text-gray-500 hover:text-black transition p-1" onClick={onClose}>
            <Icon name="Close" className="w-6 h-6 sm:w-8 sm:h-8" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 text-sm">
          <Section title="Venue Information">
            <DetailLabelValue label="Entity" value={booking.entity_id?.name || 'N/A'} />
            <DetailLabelValue
              label="Location"
              value={booking.entity_id?.address?.formattedAddress || 'N/A'}
            />
          </Section>

          <Section title="Booking Information">
            <DetailLabelValue label="Booking ID" value={booking._id} truncate />
            <DetailLabelValue
              label="Date"
              value={`${new Date(booking.starts_at).toLocaleDateString()} - ${new Date(booking.ends_at).toLocaleDateString()}`}
            />
            <DetailLabelValue
              label="Time"
              value={`${new Date(booking.starts_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })} - ${new Date(booking.ends_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`}
            />
            <DetailLabelValue label="Type" value={booking.booking_type} />
            <DetailLabelValue label="Purpose" value={booking.booking_name} />
            <DetailLabelValue label="Guests" value={booking.no_of_guests} />
            <DetailLabelValue
              label="Status"
              value={<StatusBadge status={booking.booking_status} />}
            />
          </Section>

          <Section title="Payment Details">
            <DetailLabelValue
              label="Total Fare"
              value={`₹${booking.total_price || 0}`}
              highlight={!booking.points_redeemed}
            />
            {booking.points_redeemed > 0 && (
              <>
                <DetailLabelValue
                  label="Credits Used"
                  value={`-₹${booking.redeemPointsValueInINR || booking.points_redeemed}`}
                />
                <DetailLabelValue
                  label="Amount Paid"
                  value={`₹${(booking.total_price || 0) - (booking.redeemPointsValueInINR || booking.points_redeemed)}`}
                  highlight
                />
              </>
            )}
            <DetailLabelValue
              label="Payment Status"
              value={<StatusBadge status={booking.payment_status} />}
            />
            <DetailLabelValue
              label="Payment Method"
              value={
                booking.payment_status === 'waiver_by_promo' || booking.payment_id === 'PROMO_FREE'
                  ? 'Promo Code (Waived)'
                  : booking.payment_status === 'paid_with_credits'
                    ? 'Credits'
                    : booking.payment_id
                      ? 'Razorpay'
                      : 'N/A'
              }
            />
          </Section>
        </div>

        <div className="p-4 border-t flex justify-end">
          <Button className="bg-[#0d9488] text-white" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

const DetailLabelValue = ({ label, value, highlight, truncate }) => (
  <div className="flex justify-between items-start gap-3 border-b last:border-b-0 pb-2 border-gray-100">
    <span className="text-gray-500 text-xs sm:text-sm whitespace-nowrap flex-shrink-0">
      {label}
    </span>
    <div
      className={`text-right font-medium ${highlight ? 'text-base sm:text-lg text-black' : 'text-xs sm:text-sm text-gray-900'} ${truncate ? 'truncate max-w-[150px]' : ''}`}
    >
      {value}
    </div>
  </div>
);

const Section = ({ title, children }) => (
  <div className="bg-gray-50 border rounded-xl p-3 sm:p-4 space-y-2">
    <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-2">{title}</h3>
    {children}
  </div>
);

const StatusBadge = ({ status }) => {
  const normalized = status?.toLowerCase();

  const styles =
    normalized === 'confirm' || normalized === 'confirmed'
      ? 'bg-green-100 text-green-700'
      : normalized === 'pending'
        ? 'bg-yellow-100 text-yellow-700'
        : normalized === 'cancelled' || normalized === 'canceled' || normalized === 'failed'
          ? 'bg-red-100 text-red-700'
          : 'bg-gray-100 text-gray-700';

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold capitalize ${styles}`}
    >
      {status}
    </span>
  );
};

export default BookingDetailsModal;
