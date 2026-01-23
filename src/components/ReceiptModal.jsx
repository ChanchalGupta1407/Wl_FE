import { Button } from '../features/BookingOverview/ui/button';
import Icon from './Icon/Icon';
import WL_Logo from 'src/assets/WL_Logo.webp';

const ReceiptModal = ({ booking, onClose, onDownload }) => (
  <div className="fixed inset-0 bg-black/50 flex justify-center items-start z-50 py-6 md:py-10">
    <div className="white-bg w-full md:w-[420px] max-w-lg h-auto max-h-[calc(100vh-3rem)] shadow-2xl overflow-y-auto relative rounded-2xl">
      <div className="sticky top-0 white-bg z-10 border-b px-6 py-4 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <img src={WL_Logo} alt="Logo" className="w-10 h-10 rounded-md" />
          <h2 className="text-lg font-semibold">Booking Receipt</h2>
        </div>

        <div className="flex items-center gap-2">
          <Button className="bg-primary gap-2" size="sm" onClick={() => onDownload(booking)}>
            Download
            <Icon name="DownloadWhite" className="w-5 h-5" />
          </Button>

          <button className="text-gray-500 hover:text-black transition" onClick={onClose}>
            <Icon name="Close" className="w-8 h-8" />
          </button>
        </div>
      </div>

      <div className="hidden print:block text-center border-b pb-4 mb-6">
        <img src="/WL.webp" alt="Logo" className="w-12 h-12 mx-auto mb-2" />
        <h2 className="text-xl font-bold">Booking Receipt</h2>
      </div>

      <div className="p-6 space-y-4 text-sm print:p-0 print:space-y-3">
        <ReceiptItem label="Booking ID" value={booking._id} />
        <ReceiptItem label="Entity" value={booking.entity_id?.name || 'N/A'} />
        <ReceiptItem
          label="Location"
          value={booking.entity_id?.address?.formattedAddress || 'N/A'}
        />
        <ReceiptItem
          label="Start Date"
          value={new Date(booking.booking_start_date).toLocaleDateString()}
        />
        <ReceiptItem label="Start Time" value={booking.booking_start_time} />
        <ReceiptItem
          label="End Date"
          value={new Date(booking.booking_end_date).toLocaleDateString()}
        />
        <ReceiptItem label="End Time" value={booking.booking_end_time} />
        <ReceiptItem label="Duration" value={booking.booking_type || 'N/A'} />
        <ReceiptItem label="Booking Type" value={booking.booking_name} />
        <ReceiptItem label="Guests" value={booking.no_of_guests} />
        <ReceiptItem label="Status" value={<StatusBadge status={booking.booking_status} />} />

        <Section title="User Information">
          <ReceiptItem label="Name" value={booking.user_id?.name} />
          <ReceiptItem label="Email" value={booking.user_id?.email} />
          <ReceiptItem label="Contact" value={booking.user_id?.contact_no} />
        </Section>

        <Section title="Payment Details">
          <ReceiptItem label="Total Price" value={`₹${booking.total_price || 0}`} highlight />
          <ReceiptItem
            label="Payment Status"
            value={<StatusBadge status={booking.payment_status} />}
          />
          <ReceiptItem
            label="Payment Method"
            value={
              booking.payment_status === 'paid_with_credits'
                ? 'Credits'
                : booking.payment_id
                  ? 'Razorpay'
                  : 'N/A'
            }
          />
          <ReceiptItem label="Transaction ID" value={booking.payment_id || 'N/A'} />
        </Section>
      </div>

      <div className="h-6 print:hidden" />
    </div>
  </div>
);

const ReceiptItem = ({ label, value, highlight }) => (
  <div className="flex justify-between items-start gap-4 border-b last:border-b-0 pb-2">
    <span className="text-black">{label}</span>
    <span
      className={`text-right font-medium ${highlight ? 'text-lg text-black' : 'text-gray-900'}`}
    >
      {value}
    </span>
  </div>
);

const Section = ({ title, children }) => (
  <div className="bg-gray-50 border rounded-xl p-4 space-y-2 mt-6 print:border-gray-300">
    <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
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
    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${styles}`}>
      {status}
    </span>
  );
};

export default ReceiptModal;
