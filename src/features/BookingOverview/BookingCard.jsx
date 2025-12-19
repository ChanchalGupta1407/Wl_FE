import React, { useEffect, useState } from 'react';
import Button from '../../components/common/Button';
import { Card, CardContent } from './ui/card';
import Icon from '../../components/Icon/Icon';

const BookingCard = React.memo(function BookingCard({
  b,
  getBookingType,
  setSelectedBooking,
  setCancelBooking,
  setFeedbackBooking,
  handleDownloadReceipt,
  handleCompletePayment,
  handleExtendBooking,
  handleRebook,
  userRole, // Add this prop
}) {
  const bookingType = getBookingType(b);
  const [canShowExtendBooking, setCanShowExtendBooking] = useState(false);
  const [remainingTime, setRemainingTime] = useState(null);

  useEffect(() => {
    if (!b?.booking_end_date || !b?.booking_end_time) return;
    const endDate = new Date(b.booking_end_date);
    const [endHour, endMinute] = b.booking_end_time.split(':').map(Number);
    endDate.setHours(endHour, endMinute, 0, 0);

    const bookingEndDateTime = endDate;

    const thirtyMinBeforeEnd = new Date(
      bookingEndDateTime.getTime() - 30 * 60 * 1000
    );

    const interval = setInterval(() => {
      const now = new Date();

      const isNotEnded = now < bookingEndDateTime;
      const isWithinLast30Min = now >= thirtyMinBeforeEnd;
      const isValidStatus =
        b.booking_status !== 'CANCELLED' &&
        b.booking_status !== 'COMPLETED';

      if (isNotEnded && isWithinLast30Min && isValidStatus) {
        setCanShowExtendBooking(true);
        setRemainingTime(bookingEndDateTime - now);
      } else {
        setCanShowExtendBooking(false);
        setRemainingTime(null);
      }

      if (now >= bookingEndDateTime) {
        setCanShowExtendBooking(false);
        setRemainingTime(null);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [b]);

  const formatTime = (ms) => {
    if (!ms) return '';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  };
  
  const typeClasses = {
    pending: 'bg-yellow-100 text-yellow-600',
    accepted: 'bg-blue-100 text-blue-600',
    confirmed: 'bg-green-100 text-green-600',
    active: 'bg-indigo-100 text-indigo-600',
    upcoming: 'bg-purple-100 text-purple-600',
    completed: 'bg-gray-200 text-gray-600',
    cancelled: 'bg-red-100 text-red-600 line-through',
  };

  const bookingTypeClass = typeClasses[bookingType] || 'bg-gray-100 text-gray-600';

  return (
    <Card className="shadow-sm border rounded-lg hover:shadow-md">
      <CardContent className="p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <p className="text-xs sm:text-sm break-all">
            Booking ID: <span className="font-medium">{String(b._id)}</span>
          </p>
          <span
            className={`self-start sm:self-auto text-xs px-2 py-1 rounded-full capitalize ${bookingTypeClass}`}
          >
            {bookingType || 'unknown'}
          </span>
        </div>

        <h3 className="font-bold text-base sm:text-lg">{b.entity_id?.name || 'No Entity Name'}</h3>

        <div className="flex items-start gap-2 text-xs sm:text-sm">
          <Icon name="MapPin" className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <span className="break-words">
            {b.entity_id?.address?.formattedAddress || 'No address available'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <Icon name="CalenderIcon" className="w-5 h-5 sm:w-6 sm:h-6" />
          {b.booking_start_date ? new Date(b.booking_start_date).toLocaleDateString() : 'N/A'}
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <Icon name="Clock" className="w-5 h-5 sm:w-6 sm:h-6" />
          {b.booking_end_date ? new Date(b.booking_end_date).toLocaleDateString() : 'N/A'}{' '}
          {b.booking_end_time && `- ${b.booking_end_time}`}
        </div>

        <p className="text-xs sm:text-sm text-gray mt-2">
          {b.booking_name} | {b.booking_type} | {b.no_of_guests} guests
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
          <Button
            className="bg-primary px-3 w-full sm:w-auto text-nowrap text-sm "
            onClick={() => setSelectedBooking(b)}
          >
            View Details
          </Button>

          {bookingType === 'pending' && (
            <>
              <Button
                size="sm"
                className="w-full sm:w-auto bg-primary"
                onClick={() => handleCompletePayment(b)}
              >
                Complete Payment
              </Button>

              <Button
                size="sm"
                bgColor="bg-red-500 hover:bg-red-600"
                textColor="text-white"
                className="w-full sm:w-auto"
                onClick={() => setCancelBooking(b)}
              >
                Cancel
              </Button>
            </>
          )}

          {(bookingType === 'accepted' || bookingType === 'upcoming') && (
            <Button
              size="sm"
              bgColor="bg-red-500 hover:bg-red-600"
              textColor="text-white"
              className="w-full sm:w-auto"
              onClick={() => setCancelBooking(b)}
            >
              Cancel
            </Button>
          )}

          {bookingType === 'confirmed' && (
            <>
              <Button
                size="sm"
                className="w-full sm:w-auto bg-primary"
                onClick={() => handleDownloadReceipt(b)}
              >
                Download Receipt
              </Button>

              <Button
                size="sm"
                bgColor="bg-danger"
                textColor="white-text"
                className="w-full sm:w-auto"
                onClick={() => setCancelBooking(b)}
              >
                Cancel
              </Button>
            </>
          )}

          {(bookingType === 'active' || bookingType === 'confirmed') &&
            canShowExtendBooking && (
              <div className="col-span-full p-2 rounded bg-red-50 border border-red-200">
                <p className="text-xs font-semibold text-red-600">
                  Booking ends in {formatTime(remainingTime)}
                </p>

                {/* Show different button for working professionals */}
               <Button
  type="button"
  size="sm"
  className="w-full sm:w-auto mt-2 bg-primary text-white hover:bg-primary/90"
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    handleExtendBooking(b, userRole === 'professional');
  }}
>
  {userRole === 'professional' ? 'Extend Hours' : 'Extend Booking'}
</Button>

              <Button
                size="sm"
                bgColor="bg-primary"
                textColor="text-white"
                className="w-full sm:w-auto"
                onClick={() => handleDownloadReceipt(b)}
              >
                Download Receipt
              </Button>
            </div>
            
          )}

          {bookingType === 'completed' && (
            <>
              <Button
                size="sm"
                bgColor="bg-primary"
                textColor="text-white"
                className="w-full sm:w-auto"
                onClick={() => setFeedbackBooking(b)}
              >
                Feedback
              </Button>

              <Button
                size="sm"
                bgColor="bg-primary"
                textColor="text-white"
                className="w-full sm:w-auto"
                onClick={() => handleRebook(b)}
              >
                Rebook
              </Button>

              <Button
                size="sm"
                bgColor="bg-primary"
                textColor="text-white"
                className="w-full sm:w-auto"
                onClick={() => handleDownloadReceipt(b)}
              >
                Download Receipt
              </Button>
            </>
          )}
          {/* 
            {bookingType === 'cancelled' && (
              <>
                <Button size="sm" bgColor="bg-blue-500 hover:bg-blue-600" textColor="text-white" onClick={() => handleRebook(b)}>
                  Rebook
                </Button>
              </>
            )} */}
        </div>
      </CardContent>
    </Card>
  );
});

export default BookingCard;
