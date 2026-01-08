import React from 'react';
import Icon from '../../../components/Icon/Icon';

const BookingDetailsModal = ({ booking, onClose }) => {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">Booking Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <Icon name="RejectedReservation" className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div className="flex justify-end">
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                booking.booking_status === 'CONFIRMED'
                  ? 'bg-green-100 text-green-800'
                  : booking.booking_status === 'PENDING'
                  ? 'bg-yellow-100 text-yellow-800'
                  : booking.booking_status === 'CANCELLED'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {booking.booking_status}
            </span>
          </div>

          {/* User Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">User</h3>
              <p className="text-gray-900">{booking.user_id?.name || 'N/A'}</p>
              <p className="text-sm text-gray-600">{booking.user_id?.email || 'N/A'}</p>
              <p className="text-sm text-gray-600">{booking.user_id?.contact_no || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Entity</h3>
              <p className="text-gray-900">{booking.entity_id?.name || 'N/A'}</p>
              <p className="text-sm text-gray-600">
                {booking.entity_id?.address?.formattedAddress || 'N/A'}
              </p>
            </div>
          </div>

          <hr />

          {/* Booking Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Booking Type</h3>
              <p className="text-gray-900">{booking.booking_type}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Duration Type</h3>
              <p className="text-gray-900">{booking.durationType}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Start Date & Time</h3>
              <p className="text-gray-900">
                {new Date(booking.booking_start_date).toLocaleDateString()} at{' '}
                {booking.booking_start_time}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">End Date & Time</h3>
              <p className="text-gray-900">
                {new Date(booking.booking_end_date).toLocaleDateString()} at{' '}
                {booking.booking_end_time}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Guests</h3>
              <p className="text-gray-900">{booking.no_of_guests}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Purpose</h3>
              <p className="text-gray-900">{booking.booking_purpose || 'N/A'}</p>
            </div>
          </div>

          <hr />

          {/* Payment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Total Price</h3>
              <p className="text-lg font-bold text-gray-900">₹{booking.total_price}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Payment Status</h3>
              <p className="text-gray-900">{booking.payment_status || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Payment ID</h3>
              <p className="text-gray-900">{booking.payment_id || 'N/A'}</p>
            </div>
          </div>

          {/* Extended Info if any */}
          {(booking.extended_hours || booking.extra_price > 0) && (
            <>
              <hr />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Extended Hours</h3>
                  <p className="text-gray-900">{booking.extended_hours || 0}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Extra Price</h3>
                  <p className="text-gray-900">₹{booking.extra_price || 0}</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsModal;
