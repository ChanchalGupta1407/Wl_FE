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
import BookingHeader from '../../components/BookingHeader';
import BookingCard from './BookingCard'; // Import BookingCard
import Modal from '../../components/Modal'; // Import Modal
import ReceiptModal from '../../components/ReceiptModal'; // Import ReceiptModal
import TabButton from '../../components/TabButton'; // Import TabButton
import FilterButton from '../../components/FilterButton'; // Import FilterButton
import { BOOKING_STATUS_TABS, BOOKING_FILTER_TYPES } from '../../constants/bookingConstants'; // Import constants
import { downloadReceipt } from '../../utils/helperFunctions';
import { Button } from './ui/button'; // Re-import Button for NoData component
import nodata from '/nodata.jpg';

const MyBooking = () => {
  const [tab, setTab] = useState('past');
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelBooking, setCancelBooking] = useState(null);
  const [feedbackBooking, setFeedbackBooking] = useState(null);

  const [redeemModalBooking, setRedeemModalBooking] = useState(0);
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
          {BOOKING_STATUS_TABS.map((status) => (
            <TabButton key={status} label={status} currentTab={tab} setTab={setTab} />
          ))}
        </div>

        {/* Filter */}
        <div className="p-4 flex gap-2">
          {BOOKING_FILTER_TYPES.map((type) => (
            <FilterButton key={type} label={type} currentFilter={filter} setFilter={setFilter} />
          ))}
        </div>

        {/* Bookings */}
        <div className="grid md:grid-cols-2 gap-4 p-4">
          {isLoading ? (
            <p>Loading bookings...</p>
          ) : error ? (
            <p>Error fetching bookings.</p>
          ) : filteredBookings.length ? (
            filteredBookings.map((b) => (
              <BookingCard
                key={b._id}
                b={b}
                getBookingType={getBookingType}
                setSelectedBooking={setSelectedBooking}
                setCancelBooking={setCancelBooking}
                setFeedbackBooking={setFeedbackBooking}
              />
            ))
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

export default MyBooking;
