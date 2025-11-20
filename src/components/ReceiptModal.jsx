import React from 'react';
import { Button } from '../features/BookingOverview/ui/button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faDownload } from '@fortawesome/free-solid-svg-icons';

const ReceiptModal = ({ booking, onClose, onDownload }) => (
  <div className="fixed inset-0 bg-black/50 flex justify-end z-50">
    <div className="bg-white w-full md:w-[420px] max-w-lg h-full shadow-xl overflow-y-auto p-6 relative mx-auto">
      <button className="absolute top-4 right-4 text-gray-500 hover:text-black" onClick={onClose}>
        <FontAwesomeIcon icon={faTimes} size="xl" />{' '}
        {/* TODO: Replace with Deotech Solutions Icon. */}
      </button>
      <div className="flex justify-start gap-8 items-center border-b border-gray-200 pb-3 mb-4">
        <h2 className="text-xl font-bold">Booking Receipt</h2>
        <Button
          className="bg-green-600 text-white gap-2"
          size="sm"
          onClick={() => onDownload(booking)}
        >
          Download <FontAwesomeIcon icon={faDownload} />{' '}
          {/* TODO: Replace with Deotech Solutions Icon. */}
        </Button>
      </div>

      <div className="space-y-3 text-sm">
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
        <ReceiptItem label="Status" value={booking.booking_status} />

        <Section title="User Information">
          <ReceiptItem label="Name" value={booking.user_id?.name} />
          <ReceiptItem label="Email" value={booking.user_id?.email} />
          <ReceiptItem label="Contact" value={booking.user_id?.contact_no} />
        </Section>

        <Section title="Payment Details">
          <ReceiptItem label="Total Amount" value={`₹${booking.total_price || 0}`} />
          <ReceiptItem label="Payment Status" value={booking.payment_status} />
          <ReceiptItem label="Payment Method" value={booking.payment_id ? 'Online' : 'N/A'} />
          <ReceiptItem label="Transaction ID" value={booking.payment_id || 'N/A'} />
        </Section>
      </div>
    </div>
  </div>
);

const ReceiptItem = ({ label, value }) => (
  <p className="flex justify-between">
    <span className="font-medium">{label}:</span> {value}
  </p>
);

const Section = ({ title, children }) => (
  <div className="bg-gray-50 p-4 rounded-lg mt-4">
    <h3 className="font-semibold text-lg mb-2">{title}</h3>
    {children}
  </div>
);

export default ReceiptModal;
