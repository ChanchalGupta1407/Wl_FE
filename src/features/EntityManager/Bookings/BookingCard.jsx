import React from 'react';
import { format } from 'date-fns';
import { FaUserCircle } from 'react-icons/fa';
import { Button } from '@/features/BookingOverview/ui/button';
import { toast } from 'react-toastify';
import { useUpdateBookingStatusMutation } from '@/store/services/entityManagerApi';

const BookingCard = ({ booking }) => {
  const [updateBookingStatus] = useUpdateBookingStatusMutation();

  const {
    _id,
    user_id,
    booking_start_date,
    booking_start_time,
    booking_end_time,
    table_no,
    no_of_guests,
    booking_status,
    booking_purpose,
  } = booking;

  // SHOW Confirmed for ACCEPTED
  const statusLabelMap = {
    ACCEPTED: 'Confirmed',
    CONFIRMED: 'Confirmed',
    PENDING: 'Pending',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  // Status badge colors
  const statusClasses = {
    PENDING: 'bg-yellow-100 text-yellow-600',
    ACCEPTED: 'bg-green-100 text-green-600',
    CONFIRMED: 'bg-green-100 text-green-600',
    COMPLETED: 'bg-gray-200 text-gray-600',
    CANCELLED: 'bg-red-100 text-red-600 line-through',
  };

  // Convert frontend “Confirm” to backend “ACCEPTED”
  const frontendToBackendStatusMap = {
    ACCEPTED: 'ACCEPTED',
    CONFIRMED: 'ACCEPTED',
    PENDING: 'CONFIRMED',
  };

  const duration = (() => {
    if (!booking_start_time || !booking_end_time) return 'N/A';
    const [sh, sm] = booking_start_time.split(':').map(Number);
    const [eh, em] = booking_end_time.split(':').map(Number);

    let diff = eh * 60 + em - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;

    return (diff / 60).toFixed(1);
  })();

  const handleUpdateStatus = async (newStatus) => {
    const apiStatus = frontendToBackendStatusMap[newStatus] || newStatus;

    try {
      await updateBookingStatus({ bookingId: _id, status: apiStatus }).unwrap();
      toast.success(`Booking ${statusLabelMap[newStatus]} successfully!`);
    } catch (err) {
      toast.error('Failed to update booking.');
    }
  };

  const customerName = user_id?.name || 'N/A';
  const tableNo = Array.isArray(table_no)
    ? table_no.map((t) => t?.table_no || t).join(', ')
    : table_no;

  return (
    <div className="bg-gray-100 shadow-md rounded-lg p-4 m-2 w-[320px]">
      <div className="flex justify-between">

        {/* LEFT SECTION */}
        <div className="w-[40%]">
          <div className="flex items-center">
            {user_id?.photo ? (
              <img src={user_id.photo} className="w-8 h-8 rounded-full" />
            ) : (
              <FaUserCircle className="text-gray-500 w-8 h-8" />
            )}
            <h2 className="ml-3 font-semibold">{customerName}</h2>
          </div>

          <div className="mt-2 text-center">
            <div className="text-3xl font-bold">
              {format(new Date(booking_start_date), 'dd')}
            </div>
            <div className="text-xl font-semibold">
              {format(new Date(booking_start_date), 'MMM')}
            </div>

            <div className={`mt-2 p-1 px-3 font-bold rounded ${statusClasses[booking_status]}`}>
              {statusLabelMap[booking_status] || booking_status}
            </div>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="w-[55%]">
          <div className="text-gray-800">
            <span className="font-semibold">Table:</span> {tableNo}
          </div>

          <div className="text-gray-800">
            <span className="font-semibold">Persons:</span> {no_of_guests}
          </div>

          <div className="text-gray-800">
            <span className="font-semibold">Time:</span> {booking_start_time} - {booking_end_time}
          </div>

          <div className="text-gray-800">
            <span className="font-semibold">Duration:</span> {duration} hrs
          </div>

          {booking_purpose && (
            <div className="text-gray-800">
              <span className="font-semibold">Purpose:</span> {booking_purpose}
            </div>
          )}

          {booking_status === 'PENDING' && (
            <div className="flex gap-2 mt-4">
              <Button size="sm" onClick={() => handleUpdateStatus('ACCEPTED')}>
                Confirm
              </Button>

              <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus('CANCELLED')}>
                Reject
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
