import React from 'react';
import { format } from 'date-fns';
import { FaUserCircle } from 'react-icons/fa';

const BookingCard = ({ booking }) => {
  const {
    user_id,
    booking_start_date,
    booking_end_date,
    booking_start_time,
    booking_end_time,
    table_no,
    no_of_guests,
    booking_status,
    booking_purpose,
  } = booking;

  // Calculate duration in hours
  const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return 'N/A'; // Handle undefined times

    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    let diffMinutes = endMinutes - startMinutes;

    // Handle overnight bookings
    if (diffMinutes < 0) diffMinutes += 24 * 60;

    return (diffMinutes / 60).toFixed(1);
  };

  const customerName = user_id?.name || 'N/A';
  const tableNo = Array.isArray(table_no)
    ? table_no
      .map((t) => (typeof t === 'string' ? t : t?.table_no))
      .filter(Boolean)
      .join(', ')
    : (typeof table_no === 'string' ? table_no : table_no?.table_no || '');
  const duration = calculateDuration(booking_start_time, booking_end_time);
  const status = booking_status;

  // Format dates
  const parsedDate = new Date(booking_start_date);
  const formattedDate = format(parsedDate, 'dd');
  const formattedMonth = format(parsedDate, 'MMM');

  return (
    <div className="bg-gray-100 shadow-md rounded-lg p-4 m-2 w-[320px] md:w-[350px] xl:w-[400px] 2xl:w-[400px]">
      <div className="flex justify-between">
        <div className="w-[40%]">
          <div className="flex justify-start items-center">
            <div className="rounded-full w-8 h-8 mb-2 overflow-hidden flex items-center justify-center">
              {user_id?.photo ? (
                <img src={user_id.photo} alt="User" className="w-full h-full object-cover" />
              ) : (
                <FaUserCircle className="text-gray-500 w-8 h-8" />
              )}
            </div>
            <div className="ml-4 font-semibold">{customerName}</div>
          </div>

          <div>
            <div className="flex justify-center ml-[13px] xl:-mt-6 -mt-2 w-full">
              <div className="flex items-center justify-start h-[4.5rem] xl:text-3xl text-xl font-semibold">
                {formattedDate}
              </div>
              <div className="flex items-center justify-center xl:text-3xl text-xl font-semibold ml-3">
                {formattedMonth}
              </div>
            </div>
            <div
              className={`flex justify-center -mt-2 font-bold lg:ml-[13px] ml-[30px] ${status === 'PENDING'
                  ? 'text-yellow-500'
                  : status === 'ACCEPTED' || status === 'CONFIRMED'
                    ? 'text-green-500'
                    : 'text-red-500'
                }`}
            >
              {status}
            </div>
          </div>
        </div>

        <div className="w-[10%]"></div>

        <div className="flex flex-col justify-between align-middle w-[50%] break-words">
          <div className="text-gray-800 flex flex-wrap">
            <span className="font-semibold text-black text-nowrap">Table:</span>&nbsp;
            <span className="break-all">{tableNo}</span>
          </div>
          <div className="text-gray-800">
            <span className="font-semibold text-black">Persons:</span> {no_of_guests}
          </div>
          <div className="text-gray-800">
            <span className="font-semibold text-black">Time:</span> {booking_start_time} - {booking_end_time}
          </div>
          <div className="text-gray-800">
            <span className="font-semibold text-black">Duration:</span> {duration} hrs
          </div>
          {booking_purpose && (
            <div className="text-gray-800 flex flex-wrap break-words">
              <span className="font-semibold text-black text-nowrap">Purpose:</span>&nbsp;
              <span className="break-all">{booking_purpose}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
