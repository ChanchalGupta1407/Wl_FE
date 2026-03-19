import React from 'react';
import { format } from 'date-fns';
import { FaUserCircle } from 'react-icons/fa';
import { Button } from '@/features/BookingOverview/ui/button';
import toastService from '../../../utils/toastService';
import { useUpdateBookingStatusMutation } from '@/store/services/entityManagerApi';

const BookingCard = ({ booking }) => {
  const [updateBookingStatus] = useUpdateBookingStatusMutation();

  const {
    _id,
    user_id,
    starts_at,
    ends_at,
    table_no,
    no_of_guests,
    booking_status,
    booking_purpose,
    // Legacy fallback fields
    booking_start_date,
    booking_start_time,
    booking_end_time,
  } = booking;

  // ─── Build safe Date objects with legacy fallback ───
  const safeStartDate = (() => {
    if (starts_at) return new Date(starts_at);
    if (booking_start_date && booking_start_time) {
      const d = new Date(booking_start_date);
      const [h, m] = booking_start_time.split(':').map(Number);
      d.setUTCHours(h, m, 0, 0);
      return d;
    }
    return null;
  })();

  const safeEndDate = (() => {
    if (ends_at) return new Date(ends_at);
    if (booking_start_date && booking_end_time) {
      const d = new Date(booking_start_date);
      const [h, m] = booking_end_time.split(':').map(Number);
      d.setUTCHours(h, m, 0, 0);
      return d;
    }
    return null;
  })();

  const hasValidDates =
    safeStartDate && !isNaN(safeStartDate) && safeEndDate && !isNaN(safeEndDate);

  // SHOW Confirmed for ACCEPTED
  const statusLabelMap = {
    CONFIRMED: 'Confirmed',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  // Status badge colors
  const statusClasses = {
    CONFIRMED: 'bg-green-100 text-green-600',
    COMPLETED: 'bg-gray-200 text-gray-600',
    CANCELLED: 'bg-red-100 text-red-600 line-through',
  };

  // No longer need to map CONFIRMED to ACCEPTED, backend sends CONFIRMED directly
  const frontendToBackendStatusMap = {
    CONFIRMED: 'CONFIRMED',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
  };

  const duration = (() => {
    if (!hasValidDates) return 'N/A';
    const diffMinutes = (safeEndDate - safeStartDate) / 60000;
    return (diffMinutes / 60).toFixed(1);
  })();

  const handleUpdateStatus = async (newStatus) => {
    const apiStatus = frontendToBackendStatusMap[newStatus] || newStatus;

    try {
      await updateBookingStatus({ bookingId: _id, status: apiStatus }).unwrap();
      toastService.success(`Booking ${statusLabelMap[newStatus]} successfully!`);
    } catch (err) {
      toastService.error('Failed to update booking.');
    }
  };

  const customerName = user_id?.name || 'N/A';
  const tableNo = Array.isArray(table_no)
    ? table_no.map((t) => t?.table_no || t).join(', ')
    : table_no;

  return (
    <div className="white-bg shadow-md rounded-xl p-4 hover:shadow-lg transition-shadow duration-300 border border-gray h-full flex flex-col justify-between">
      <div className="flex justify-between items-start gap-4">
        {/* LEFT SECTION - Date & Status */}
        <div className="flex flex-col items-center min-w-[80px]">
          <div className="text-center bg-gray-50 rounded-lg p-2 w-full">
            <div className="text-2xl font-bold text-primary">
              {hasValidDates ? format(safeStartDate, 'dd') : '--'}
            </div>
            <div className="text-sm font-semibold uppercase text-gray-500">
              {hasValidDates ? format(safeStartDate, 'MMM') : '---'}
            </div>
          </div>
          <div
            className={`mt-3 px-3 py-1 rounded-full text-xs font-bold ${statusClasses[booking_status] || 'bg-gray-100 text-gray-600'}`}
          >
            {statusLabelMap[booking_status] || booking_status}
          </div>
        </div>

        {/* RIGHT SECTION - Details */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 mb-2">
            {user_id?.photo ? (
              <img
                src={user_id.photo}
                className="w-8 h-8 rounded-full object-cover border border-gray-200"
                alt="User"
              />
            ) : (
              <FaUserCircle className="text-gray-400 w-8 h-8" />
            )}
            <h2 className="font-semibold text-gray-800 truncate" title={customerName}>
              {customerName}
            </h2>
          </div>

          <div className="text-sm text-gray-600 grid grid-cols-1 gap-1">
            <div className="flex justify-between">
              <span className="font-medium">Table:</span>
              <span>{tableNo || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Guests:</span>
              <span>{no_of_guests}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Time:</span>
              <span>
                {hasValidDates
                  ? `${safeStartDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })} - ${safeEndDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Duration:</span>
              <span>{duration} hrs</span>
            </div>
          </div>

          {booking_purpose && (
            <div className="text-xs text-gray-500 italic mt-1 border-t pt-1">
              "{booking_purpose}"
            </div>
          )}
        </div>
      </div>

      {/* ACTION BUTTONS */}
      {booking_status === 'PENDING' && (
        <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
          <Button
            className="flex-1 bg-primary hover:bg-primary-dark text-white"
            size="sm"
            onClick={() => handleUpdateStatus('ACCEPTED')}
          >
            Confirm
          </Button>

          <Button
            className="flex-1 border border-red-500 text-red-500 hover:bg-red-50"
            size="sm"
            variant="outline"
            onClick={() => handleUpdateStatus('CANCELLED')}
          >
            Reject
          </Button>
        </div>
      )}
    </div>
  );
};

export default BookingCard;
