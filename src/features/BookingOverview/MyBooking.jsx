import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
  useRedeemPointsMutation,
} from '../../store/services/bookingApi';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { X, MapPin, Calendar, Clock, Download } from 'lucide-react';
import BookingHeader from '../../components/BookingHeader';
import { downloadReceipt } from '../../utils/helperFunctions';
import nodata from '/nodata.jpg';

const MyBooking = () => {
  const [tab, setTab] = useState('past');
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelBooking, setCancelBooking] = useState(null);
  const [feedbackBooking, setFeedbackBooking] = useState(null);

  const [redeemModalBooking, setRedeemModalBooking] = useState(null);
  const [availablePoints, setAvailablePoints] = useState(0);
  const [redeeming, setRedeeming] = useState(false);
  const [bookingTotalAmount, setBookingTotalAmount] = useState(0);

  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');

  const navigate = useNavigate();
  const userId = useSelector((store) => store.auth.user?.id);

  const {
    data: bookings = [],
    error,
    isLoading,
  } = useGetUserBookingsQuery(userId, {
    skip: !userId,
  });

  const [cancelBookingMutation, { isLoading: isCancelling }] = useCancelBookingMutation();
  const [submitFeedbackMutation, { isLoading: isSubmittingFeedback }] = useSubmitFeedbackMutation();
  const [redeemPointsMutation, { isLoading: isRedeemPoint }] = useRedeemPointsMutation();

  // Booking Type Helper
  const getBookingType = useCallback((booking) => {
    const today = new Date();
    const endDate = new Date(booking.booking_end_date);
    const { booking_status } = booking;

    if (['COMPLETED', 'CANCELLED', 'CURRENT', 'UPCOMING'].includes(booking_status))
      return booking_status.toLowerCase();
    if (endDate < today) return 'past';
    if (endDate > today) return 'upcoming';
    return 'active';
  }, []);

  // Filtered Bookings
  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const type = getBookingType(b);
        return (
          type === tab &&
          (filter === 'all' || b.booking_name?.toLowerCase() === filter.toLowerCase())
        );
      }),
    [bookings, tab, filter, getBookingType],
  );

  // Feedback
  const handleSubmitFeedback = async () => {
    try {
      await submitFeedbackMutation({
        userId,
        bookingId: feedbackBooking._id,
        feedbackText: feedback,
        ratings: { overallExperience: rating },
      }).unwrap();
      toast.success('Feedback submitted successfully!');
      setFeedbackBooking(null);
      setRating(0);
      setFeedback('');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to submit feedback.');
    }
  };

  // Redeem Points
  const handleRedeem = async () => {
    if (!redeemModalBooking || availablePoints === 0) return;

    try {
      setRedeeming(true);
      const res = await redeemPointsMutation({
        userId,
        bookingId: redeemModalBooking._id,
        pointsToUse: availablePoints,
        totalAmount: bookingTotalAmount,
      }).unwrap();

      toast.success('Points redeemed successfully!');
      setBookingTotalAmount(res.cashToPay);
      setAvailablePoints(res.remainingCreditPoints);
      setRedeemModalBooking(null);
    } catch (err) {
      console.error('Redeem failed:', err);
      toast.error(err?.data?.message || 'Redeem failed');
    } finally {
      setRedeeming(false);
    }
  };
  // Cancel Booking
  const handleCancelBooking = async () => {
    try {
      await cancelBookingMutation(cancelBooking._id).unwrap();
      toast.success('Booking cancelled successfully!');
      setCancelBooking(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to cancel booking.');
    }
  };

  // Download Receipt
  const handleDownloadReceipt = (booking) => downloadReceipt(booking);

  // UI Components
  const TabButton = ({ label }) => (
    <Button
      variant={tab === label ? 'default' : 'outline'}
      className="rounded-full capitalize"
      onClick={() => setTab(label)}
    >
      {label}
    </Button>
  );

  const FilterButton = ({ label }) => (
    <Button
      variant={filter === label ? 'default' : 'outline'}
      size="sm"
      className="capitalize"
      onClick={() => setFilter(label)}
    >
      {label}
    </Button>
  );

  const BookingCard = ({ b }) => {
    const bookingType = getBookingType(b);
    const typeClasses = {
      upcoming: 'bg-green-100 text-green-600',
      active: 'bg-blue-100 text-blue-600',
      past: 'bg-red-100 text-red-600',
      cancelled: 'bg-gray-200 text-gray-600 line-through',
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
            <MapPin size={14} /> {b.entity_id?.address || 'No address available'}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={14} /> {b.booking_start_date ? new Date(b.booking_start_date).toLocaleDateString() : 'N/A'}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock size={14} /> {b.booking_end_date ? new Date(b.booking_end_date).toLocaleDateString() : 'N/A'} - {b.booking_end_time}
          </div>

          <div className="flex justify-between items-center mt-3">
            <p className="text-sm">
              {b.booking_name} | {b.booking_type} | {b.no_of_guests} guests
            </p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setSelectedBooking(b)}>
                View Receipt
              </Button>

              {/* Updated condition - removed Redeem Points button */}
              {bookingType === 'active' ? (
                <Button size="sm" variant="destructive" onClick={() => setCancelBooking(b)}>
                  Cancel
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setFeedbackBooking(b)}>
                  Feedback
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const NoData = () => (
    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
      <img src={nodata} alt="No Bookings" className="w-40 h-40 mb-6 opacity-50" />
      <h3 className="text-2xl font-bold text-gray-700 mb-2">No Bookings Found</h3>
      <p className="text-gray-500 mb-4">
        You currently have no {tab} bookings.
        {filter !== 'all' && ` for ${filter}`}
      </p>
      <Button onClick={() => navigate('/workspace')}>Create a Booking</Button>
    </div>
  );

  return (
    <>
      <BookingHeader title="Bookings" />
      <div className="w-full bg-gray-50 min-h-screen border rounded-lg shadow-md">
        {/* Tabs */}
        <div className="p-4 flex justify-end items-center gap-3">
          {['active', 'past', 'upcoming', 'cancelled'].map((status) => (
            <TabButton key={status} label={status} />
          ))}
        </div>

        {/* Filter */}
        <div className="p-4 flex gap-2">
          {['all', 'team', 'individual'].map((type) => (
            <FilterButton key={type} label={type} />
          ))}
        </div>

        {/* Bookings */}
        <div className="grid md:grid-cols-2 gap-4 p-4">
          {isLoading ? (
            <p>Loading bookings...</p>
          ) : error ? (
            <p>Error fetching bookings.</p>
          ) : filteredBookings.length ? (
            filteredBookings.map((b) => <BookingCard key={b._id} b={b} />)
          ) : (
            <NoData />
          )}
        </div>

        {/* Cancel Modal */}
        {cancelBooking && (
          <Modal title="Cancel Booking?" onClose={() => setCancelBooking(null)}>
            <p className="text-sm text-gray-600">
              Are you sure you want to cancel booking <strong>{cancelBooking._id}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCancelBooking(null)}>
                No
              </Button>
              <Button variant="destructive" disabled={isCancelling} onClick={handleCancelBooking}>
                {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </Button>
            </div>
          </Modal>
        )}

        {/* Feedback Modal */}
        {feedbackBooking && (
          <Modal title="Share Your Feedback" onClose={() => setFeedbackBooking(null)}>
            <p>
              How was your experience with{' '}
              <strong>{feedbackBooking.entity_id?.name || 'the venue'}</strong>?
            </p>
            <div className="flex gap-2 justify-center my-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`cursor-pointer text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>
            <textarea
              className="w-full border p-2 rounded-md text-sm"
              rows="3"
              placeholder="Write your feedback..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setFeedbackBooking(null)}>
                Cancel
              </Button>
              <Button disabled={isSubmittingFeedback} onClick={handleSubmitFeedback}>
                {isSubmittingFeedback ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </Modal>
        )}

        {/* Redeem Points Modal */}
        {redeemModalBooking && (
          <Modal title="Redeem Points" onClose={() => setRedeemModalBooking(null)}>
            <p>You have {availablePoints} points available.</p>
            <p>Total Amount: ₹{bookingTotalAmount}</p>
            <Button onClick={handleRedeem} disabled={redeeming}>
              {redeeming ? 'Redeeming...' : 'Redeem Points'}
            </Button>
          </Modal>
        )}

        {/* Receipt Modal */}
        {selectedBooking && (
          <ReceiptModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onDownload={handleDownloadReceipt}
          />
        )}
      </div>
    </>
  );
};

//  Reusable Modals

const Modal = ({ children, onClose, title }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg shadow-lg p-6 w-[400px] space-y-4 text-center">
      <h3 className="font-bold text-lg">{title}</h3>
      {children}
    </div>
  </div>
);

const ReceiptModal = ({ booking, onClose, onDownload }) => (
  <div className="fixed inset-0 bg-black/50 flex justify-end z-50">
    <div className="bg-white w-[420px] h-full shadow-xl overflow-y-auto p-6 relative">
      <button className="absolute top-4 right-4 text-gray-500 hover:text-black" onClick={onClose}>
        <X size={24} />
      </button>
      <div className="flex justify-start gap-8 items-center border-b border-gray-200 pb-3 mb-4">
        <h2 className="text-xl font-bold">Booking Receipt</h2>
        <Button
          className="bg-green-600 text-white gap-2"
          size="sm"
          onClick={() => onDownload(booking)}
        >
          Download <Download />
        </Button>
      </div>

      <div className="space-y-3 text-sm">
        <ReceiptItem label="Booking ID" value={booking._id} />
        <ReceiptItem label="Entity" value={booking.entity_id?.name || 'N/A'} />
        <ReceiptItem label="Location" value={booking.entity_id?.address || 'N/A'} />
        <ReceiptItem
          label="Date & Time"
          value={`${new Date(booking.booking_start_date).toLocaleDateString()} | ${
            booking.booking_start_time
          }`}
        />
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
  <>
    <h3 className="font-semibold mt-4 border-t border-gray-200 pt-2">{title}</h3>
    {children}
  </>
);

export default MyBooking;
