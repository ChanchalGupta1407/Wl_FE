import React from 'react';
import Icon from '../../../components/Icon/Icon';

const BookingDetailsModal = ({ booking, onClose }) => {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">Booking Details</h2>
          <button onClick={onClose} className="text-[#0d9488] hover:text-gray-700 transition-colors">
            <Icon name="Close" className="w-12 h-12" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-2">
          {/* Status Badge */}
          <div className="flex justify-end">
            <span
              className={`px-3 py-1 rounded-lg text-sm font-semibold ${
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
              <h3 className="text-sm font-medium text-[#0d9488]">User</h3>
              <p className="text-gray-900">{booking.user_id?.name || 'N/A'}</p>
              <p className="text-sm text-gray-600">{booking.user_id?.email || 'N/A'}</p>
              <p className="text-sm text-gray-600">{booking.user_id?.contact_no || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Entity</h3>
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
              <h3 className="text-sm font-medium text-[#0d9488]">Booking Type</h3>
              <p className="text-gray-900">{booking.booking_type}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Duration Type</h3>
              <p className="text-gray-900">{booking.durationType}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Start Date & Time</h3>
              <p className="text-gray-900">
                {new Date(booking.starts_at).toLocaleDateString()} at{' '}
                {new Date(booking.starts_at).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">End Date & Time</h3>
              <p className="text-gray-900">
                {new Date(booking.ends_at).toLocaleDateString()} at{' '}
                {new Date(booking.ends_at).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Guests</h3>
              <p className="text-gray-900">{booking.no_of_guests}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Purpose</h3>
              <p className="text-gray-900">{booking.booking_purpose || 'N/A'}</p>
            </div>
          </div>

          <hr />

          {/* Payment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Total Price</h3>
              <p className="text-lg font-bold text-gray-900">
                ₹{Number(booking.total_price).toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Payment Status</h3>
              <p className="text-gray-900">{booking.payment_status || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#0d9488]">Payment ID</h3>
              <p className="text-gray-900">{booking.payment_id || 'N/A'}</p>
            </div>
          </div>

          {/* Extended Info if any */}
          {(booking.extended_hours || booking.extra_price > 0) && (
            <>
              <hr />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-[#0d9488]">Extended Hours</h3>
                  <p className="text-gray-900">{booking.extended_hours || 0}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-[#0d9488]">Extra Price</h3>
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
            className="px-6 py-1 bg-[#0d9488] text-white rounded-lg hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsModal;
