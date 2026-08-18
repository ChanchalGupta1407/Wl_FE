import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Button } from '../features/BookingOverview/ui/button';
import Icon from './Icon/Icon';
import WL_Logo from 'src/assets/WL_Logo.webp';
import { downloadBase64File } from '../utils/helperFunctions';
import { creditsToInrDisplay } from '../utils/creditConfig';
import { useGetCreditConfigQuery } from '../store/services/creditConfigApi';

const ReceiptModal = ({ booking, onClose }) => {
  const receiptRef = useRef(null);
  const { data: creditConfig } = useGetCreditConfigQuery();

  const creditValueInr = creditConfig?.creditValueInINR;
  const redeemValueInr =
    booking?.redeemPointsValueInINR ??
    booking?.redeemPointsValue ??
    (creditValueInr != null && booking?.points_redeemed
      ? creditsToInrDisplay(booking.points_redeemed, creditValueInr)
      : null);

  const handleDownload = async () => {
    if (!receiptRef.current) return;

    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2, // Higher quality
        useCORS: true, // Handle cross-origin images if any
        scrollY: -window.scrollY, // Prevent scroll offset clipping
        windowWidth: receiptRef.current.scrollWidth, // Capture full width
        windowHeight: receiptRef.current.scrollHeight, // Capture full height
      });
      const imgData = canvas.toDataURL('image/png');

      // Embed the captured receipt image into a real PDF page (scaled to A4 width,
      // paginated if it's taller than one page) instead of downloading a bare PNG.
      const pdf = new jsPDF('p', 'pt', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      downloadBase64File(pdf.output('datauristring'), `Receipt_${booking._id || 'booking'}.pdf`);
    } catch (error) {
      console.error('Error generating receipt PDF:', error);
    }
  };

  const getPaymentMethod = (booking) => {
    // Logic:
    // 1. If paid_with_credits -> 'Credits'
    // 2. If waiver_by_promo -> 'Promo Code (Waived)'
    // 3. If payment_id exists and not CREDITS/PROMO_FREE -> 'Razorpay'
    // 4. Default 'N/A'

    if (booking.payment_status === 'paid_with_credits' || booking.payment_id === 'CREDITS') {
      return 'Credits';
    }
    if (booking.payment_status === 'waiver_by_promo' || booking.payment_id === 'PROMO_FREE') {
      return 'Promo Code (Waived)';
    }
    if (booking.payment_id?.startsWith('SUBSCRIPTION_')) {
      return 'Subscription';
    }
    if (booking.payment_id) {
      return 'Razorpay';
    }
    return 'N/A';
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-end sm:items-start z-50 sm:py-6 md:py-10">
      <div className="bg-white w-full sm:w-[420px] max-w-lg h-auto max-h-[90vh] sm:max-h-[calc(100vh-3rem)] shadow-2xl overflow-y-auto relative rounded-t-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 border-b px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src={WL_Logo}
              alt="Logo"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-md flex-shrink-0"
            />
            <h2 className="text-base sm:text-lg font-semibold truncate">Booking Receipt</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <Button
              className="bg-[#0d9488] gap-1 sm:gap-2 text-xs sm:text-sm px-2.5 sm:px-3"
              size="sm"
              onClick={handleDownload}
            >
              <Icon name="DownloadWhite" className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Download</span>
            </Button>

            <button className="text-gray-500 hover:text-black transition p-1" onClick={onClose}>
              <Icon name="Close" className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Content */}
        <div ref={receiptRef} className="bg-white p-6">
          <div className="text-center border-b pb-4 mb-6">
            <img src={WL_Logo} alt="Logo" className="w-16 h-16 mx-auto mb-2" />
            <h2 className="text-xl font-bold">Booking Receipt</h2>
          </div>

          <div className="space-y-3 sm:space-y-4 text-sm">
            <ReceiptItem label="Booking ID" value={booking._id} truncate />
            <ReceiptItem label="Entity" value={booking.entity_id?.name || 'N/A'} />
            <ReceiptItem
              label="Location"
              value={booking.entity_id?.address?.formattedAddress || 'N/A'}
            />
            <ReceiptItem
              label="Start Date"
              value={new Date(booking.starts_at).toLocaleDateString()}
            />
            <ReceiptItem
              label="Start Time"
              value={new Date(booking.starts_at).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })}
            />
            <ReceiptItem label="End Date" value={new Date(booking.ends_at).toLocaleDateString()} />
            <ReceiptItem
              label="End Time"
              value={new Date(booking.ends_at).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })}
            />
            <ReceiptItem label="Duration" value={booking.booking_type || 'N/A'} />
            <ReceiptItem label="Booking Type" value={booking.booking_name} />
            <ReceiptItem label="Guests" value={booking.no_of_guests} />
            <ReceiptItem label="Status" value={<StatusBadge status={booking.booking_status} />} />

            <Section title="User Information">
              <ReceiptItem label="Name" value={booking.user_id?.name} />
              <ReceiptItem label="Email" value={booking.user_id?.email} truncate />
              <ReceiptItem label="Contact" value={booking.user_id?.contact_no} />
            </Section>

            <Section title="Payment Details">
              <ReceiptItem label="Total Fare" value={`₹${booking.total_price || 0}`} highlight={!booking.points_redeemed} />
              {booking.points_redeemed > 0 && (
                <>
                  <ReceiptItem
                    label="Credits Used"
                    value={`-₹${
                      redeemValueInr != null ? Number(redeemValueInr).toFixed(2) : '—'
                    } (${booking.points_redeemed} pts)`}
                  />
                  <ReceiptItem
                    label="Amount Paid"
                    value={`₹${
                      redeemValueInr != null
                        ? ((booking.total_price || 0) - Number(redeemValueInr)).toFixed(2)
                        : booking.total_price || 0
                    }`}
                    highlight
                  />
                </>
              )}
              <ReceiptItem
                label="Payment Status"
                value={<StatusBadge status={booking.payment_status} />}
              />
              <ReceiptItem label="Payment Method" value={getPaymentMethod(booking)} />
              <ReceiptItem label="Transaction ID" value={booking.payment_id || 'N/A'} truncate />
            </Section>
          </div>

          <div className="mt-8 pt-4 border-t text-center text-xs text-gray-400">
            <p>Thank you for booking with WorkLeisure!</p>
            <p>For support, contact us at info@workleisure.in</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReceiptItem = ({ label, value, highlight, truncate }) => (
  <div className="flex justify-between items-start gap-3 sm:gap-4 border-b last:border-b-0 pb-2">
    <span className="text-black text-xs sm:text-sm whitespace-nowrap flex-shrink-0">{label}</span>
    <span
      className={`text-right font-medium ${
        highlight ? 'text-base sm:text-lg text-black' : 'text-xs sm:text-sm text-gray-900'
      } ${truncate ? 'break-all max-w-[200px] sm:max-w-[260px]' : ''}`}
    >
      {value}
    </span>
  </div>
);

const Section = ({ title, children }) => (
  <div className="bg-gray-50 border rounded-xl p-3 sm:p-4 space-y-2 mt-4 sm:mt-6 print:border-gray-300">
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
          : normalized === 'waiver_by_promo'
            ? 'bg-blue-100 text-blue-700'
            : 'bg-gray-100 text-gray-700';

  return (
    <span
      className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold capitalize ${styles}`}
    >
      {status === 'waiver_by_promo' ? 'Promo Waived' : status}
    </span>
  );
};

export default ReceiptModal;
