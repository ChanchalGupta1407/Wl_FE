import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapPin, faCalendar, faClock } from '@fortawesome/free-solid-svg-icons';

const BookingCard = React.memo(
  ({ b, getBookingType, setSelectedBooking, setCancelBooking, setFeedbackBooking }) => {
    const bookingType = getBookingType(b);
    const typeClasses = {
      upcoming: 'bg-green-100 text-green-600',
      active: 'bg-blue-100 text-blue-600',
      past: 'bg-red-100 text-red-600',
      cancelled: 'bg-gray-200 text-gray-600 line-through',
      completed: 'bg-purple-100 text-purple-600', // Added completed status
    };

    return (
      <Card key={b._id} className="shadow-sm border rounded-lg hover:shadow-md">
        <CardContent className="p-4 space-y-2">
          <div className="flex justify-between items-center">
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
            <FontAwesomeIcon icon={faMapPin} size="sm" />{' '}
            {b.entity_id?.address?.formattedAddress || 'No address available'}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FontAwesomeIcon icon={faCalendar} size="sm" />{' '}
            {b.booking_start_date ? new Date(b.booking_start_date).toLocaleDateString() : 'N/A'}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FontAwesomeIcon icon={faClock} size="sm" />{' '}
            {b.booking_end_date ? new Date(b.booking_end_date).toLocaleDateString() : 'N/A'} -{' '}
            {b.booking_end_time}
          </div>

          <div className="flex justify-between items-center mt-3">
            <p className="text-sm">
              {b.booking_name} | {b.booking_type} | {b.no_of_guests} guests
            </p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setSelectedBooking(b)}>
                View Receipt
              </Button>

              {bookingType === 'active' ? (
                <Button size="sm" variant="destructive" onClick={() => setCancelBooking(b)}>
                  Cancel
                </Button>
              ) : bookingType === 'completed' ? ( // Show feedback button for completed bookings
                <Button size="sm" variant="outline" onClick={() => setFeedbackBooking(b)}>
                  Feedback
                </Button>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  },
);

export default BookingCard;
