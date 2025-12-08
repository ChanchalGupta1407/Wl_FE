import React from 'react';
import Button from '../../components/common/Button';
import { Card, CardContent } from './ui/card';
import Icon from '../../components/Icon/Icon';

const BookingCard = React.memo(
  ({
    b,
    getBookingType,
    setSelectedBooking,
    setCancelBooking,
    setFeedbackBooking,
    handleDownloadReceipt,
    handleCompletePayment,
    handleExtendBooking,
    handleRebook,
  }) => {
    const bookingType = getBookingType(b);
    const typeClasses = {
      pending: 'bg-yellow-100 text-yellow-600',
      accepted: 'bg-blue-100 text-blue-600',
      confirmed: 'bg-green-100 text-green-600',
      active: 'bg-indigo-100 text-indigo-600',
      upcoming: 'bg-purple-100 text-purple-600',
      completed: 'bg-gray-200 text-gray-600',
      cancelled: 'bg-red-100 text-red-600 line-through',
    };

    return (
      <Card key={b._id} className="shadow-sm border rounded-lg hover:shadow-md">
        <CardContent className="p-4 space-y-2">
          <div className="flex justify-between items-center pt-4">
            <p className="text-sm">
              Booking ID: <span className="font-medium">{String(b._id)}</span>
            </p>
            <span
              className={`text-xs px-2 py-1 rounded-full capitalize ${typeClasses[bookingType]}`}
            >
              {bookingType}
            </span>
          </div>

          <h3 className="font-bold text-lg">{b.entity_id?.name || 'No Entity Name'}</h3>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="MapPin" className="w-10 h-10" /> {/* TODO: Replace with Deotech Solutions Icon. */}{' '}
            {b.entity_id?.address?.formattedAddress || 'No address available'}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="CalenderIcon" className="w-10 h-10" />{' '}
            {/* TODO: Replace with Deotech Solutions Icon. */}{' '}
            {b.booking_start_date ? new Date(b.booking_start_date).toLocaleDateString() : 'N/A'}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Clock" className="w-10 h-10" /> {/* TODO: Replace with Deotech Solutions Icon. */}{' '}
            {b.booking_end_date ? new Date(b.booking_end_date).toLocaleDateString() : 'N/A'} -{' '}
            {b.booking_end_time}
          </div>

          <div className="flex justify-between items-center mt-3">
            <p className="text-sm">
              {b.booking_name} | {b.booking_type} | {b.no_of_guests} guests
            </p>

          </div>
          <div className="flex gap-2">
            <Button size="sm" className='bg-gradient-to-b from-emerald-600 to-emerald-700 text-white px-3' onClick={() => setSelectedBooking(b)}>
              View Details
            </Button>

            {bookingType === 'pending' && (
              <>
                <Button size="sm" bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700" textColor="text-white" onClick={() => handleCompletePayment(b)}>
                  Complete Payment
                </Button>
                <Button size="sm" bgColor="bg-red-500 hover:bg-red-600" textColor="text-white" onClick={() => setCancelBooking(b)}>
                  Cancel
                </Button>
              </>
            )}

            {(bookingType === 'accepted' || bookingType === 'upcoming') && (
              <Button size="sm" bgColor="bg-red-500 hover:bg-red-600" textColor="text-white" onClick={() => setCancelBooking(b)}>
                Cancel
              </Button>
            )}

            {bookingType === 'confirmed' && (
              <>
                <Button size="sm" bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700" textColor="text-white" onClick={() => handleDownloadReceipt(b)}>
                  Download Receipt
                </Button>
                <Button size="sm" bgColor="bg-red-500 hover:bg-red-600" textColor="text-white" onClick={() => setCancelBooking(b)}>
                  Cancel
                </Button>
              </>
            )}

            {bookingType === 'active' && (
              <>
                <Button size="sm" bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700" textColor="text-white" onClick={() => handleExtendBooking(b)}>
                  Extend Booking
                </Button>
                <Button size="sm" bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700" textColor="text-white" onClick={() => handleDownloadReceipt(b)}>
                  Download Receipt
                </Button>
              </>
            )}

            {bookingType === 'completed' && (
              <>
                <Button size="sm" bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700" textColor="text-white" onClick={() => setFeedbackBooking(b)}>
                  Feedback
                </Button>
                <Button size="sm" bgColor="bg-green-500 hover:bg-green-600" textColor="text-white" onClick={() => handleRebook(b)}>
                  Rebook
                </Button>
                <Button size="sm" bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700" textColor="text-white" onClick={() => handleDownloadReceipt(b)}>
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
  },
);

export default BookingCard;
