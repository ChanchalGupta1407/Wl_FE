import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
  useRedeemPointsMutation,
  useGetUserBookingsByTypeQuery,
} from '../../store/services/bookingApi';
import BookingHeader from '../../components/BookingHeader';
import BookingCard from './BookingCard';
import Modal from '../../components/Modal';
import ReceiptModal from '../../components/ReceiptModal';
import TabButton from '../../components/TabButton';
import FilterButton from '../../components/FilterButton';
import { BOOKING_STATUS_TABS, BOOKING_FILTER_TYPES } from '../../constants/bookingConstants';
import { downloadReceipt } from '../../utils/helperFunctions';
import { Button } from './ui/button';
import nodata from '/nodata.jpg';
import Loading from '../../components/Loading';
import toastService from '../../utils/toastService';

const MyBooking = () => {
  const [tab, setTab] = useState('upcoming');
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

  const isUpcomingOrPrevious = ['upcoming', 'previous', 'active'].includes(tab);

  const {
    data: bookings = [],
    error,
    isLoading,
  } = isUpcomingOrPrevious
      ? useGetUserBookingsByTypeQuery(
        { userId, type: tab },
        { skip: !userId }
      )
      : useGetUserBookingsQuery(
        { userId, status: tab.toUpperCase() },
        { skip: !userId }
      );

  const [cancelBookingMutation, { isLoading: isCancelling }] = useCancelBookingMutation();
  const [submitFeedbackMutation, { isLoading: isSubmittingFeedback }] = useSubmitFeedbackMutation();
  const [redeemPointsMutation, { isLoading: isRedeemPoint }] = useRedeemPointsMutation();

  // Booking Type Helper - Kept for reference but not used in filtering anymore
  const getBookingType = useCallback((booking) => {
    const now = new Date();
    const bookingStartDate = new Date(booking.booking_start_date);
    const [startHour, startMinute] = booking.booking_start_time.split(':').map(Number);
    bookingStartDate.setHours(startHour, startMinute, 0, 0);

    const bookingEndDate = new Date(booking.booking_end_date);
    const [endHour, endMinute] = booking.booking_end_time.split(':').map(Number);
    bookingEndDate.setHours(endHour, endMinute, 0, 0);

    const { booking_status } = booking;

    if (booking_status === 'COMPLETED') return 'completed';
    if (booking_status === 'CANCELLED') return 'cancelled';
    if (booking_status === 'PENDING') return 'pending';
    if (booking_status === 'CONFIRMED') return 'confirmed';

    // If the booking is 'ACCEPTED' and not yet active or completed by date
    if (booking_status === 'ACCEPTED' && now < bookingStartDate) return 'upcoming';

    if (now >= bookingStartDate && now <= bookingEndDate) return 'active';
    if (now > bookingEndDate) return 'completed';

    return 'upcoming'; // All other statuses are considered upcoming
  }, []);

  // The API already filters by type (tab), so we don't need to filter again
  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        // Only apply the booking_name filter (Individual/Team/All)
        // API already filtered by type (active/upcoming/previous/etc)
        return (
          filter === 'all' ||
          b.booking_name?.toLowerCase().includes(filter.toLowerCase())
        );
      }),
    [bookings, filter],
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
      toastService.success('Feedback submitted successfully!');
      setFeedbackBooking(null);
      setRating(0);
      setFeedback('');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to submit feedback.');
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

      toastService.success('Points redeemed successfully!');
      setBookingTotalAmount(res.cashToPay);
      setAvailablePoints(res.remainingCreditPoints);
      setRedeemModalBooking(null);
    } catch (err) {
      console.error('Redeem failed:', err);
      toastService.error(err?.data?.message || 'Redeem failed');
    } finally {
      setRedeeming(false);
    }
  };

  // Cancel Booking
  const handleCancelBooking = async () => {
    try {
      await cancelBookingMutation(cancelBooking._id).unwrap();
      toastService.success('Booking cancelled successfully!');
      setCancelBooking(null);
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to cancel booking.');
    }
  };

  // Download Receipt
  const handleDownloadReceipt = (booking) => downloadReceipt(booking);

  // Placeholder for Complete Payment
  const handleCompletePayment = (booking) => {
    toastService.info(`Complete payment for booking ${booking._id} - functionality not yet implemented.`);
    // In a real scenario, this would navigate to a payment page or open a payment modal
  };

  // Placeholder for Extend Booking
  const handleExtendBooking = (booking) => {
    toastService.info(`Extend booking ${booking._id} - functionality not yet implemented.`);
    // In a real scenario, this would open a modal to select extension duration and process payment
  };

  // Rebook - Navigate to workspace detail page to rebook the same venue
  const handleRebook = (booking) => {
    if (booking?.entity_id?._id) {
      navigate(`/workspace/${booking.entity_id._id}`, {
        state: {
          prefilledData: {
            booking_type: booking.booking_type,
            booking_name: booking.booking_name,
            no_of_guests: String(booking.no_of_guests),
            booking_purpose: booking.booking_purpose,
            specialRequest: booking.specialRequest,
            durationType: booking.durationType || 'hourly',
          },
        },
      });
    } else {
      toastService.error('Unable to rebook. Venue information not found.');
    }
  };

  const NoData = () => (
    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
      <img src={nodata} alt="No Bookings" className="w-40 h-40 mb-6 opacity-50" />
      <h2 className="text-2xl font-bold text-gray-700 mb-2">No Bookings Found</h2>
      <p className="text-gray-500 mb-4">
        You currently have no {tab} bookings
        {filter !== 'all' && ` for ${filter}`}.
      </p>
      <Button onClick={() => navigate('/workspace')}>Create a Booking</Button>
    </div>
  );

<<<<<<< Updated upstream
  return (
    <>
      <div className="w-full bg-gray-50 min-h-screen border rounded-lg shadow-md">
        {/* Tabs */}
        <div className="p-4 flex justify-end items-center gap-3">
          {BOOKING_STATUS_TABS
            .filter(
              (status) =>
                status.toLowerCase() !== 'pending' &&
                status.toLowerCase() !== 'confirmed'
            )
            .map((status) => (
              <TabButton key={status} label={status} currentTab={tab} setTab={setTab} />
            ))}
        </div>
=======
 return (
  <>
    <div className="w-full bg-gray-50 min-h-screen border rounded-lg shadow-md">
>>>>>>> Stashed changes

      {/* Tabs */}
      <div className="p-3 sm:p-4 flex overflow-x-auto gap-2 justify-start sm:justify-end">
        {BOOKING_STATUS_TABS.map((status) => (
          <TabButton
            key={status}
            label={status}
            currentTab={tab}
            setTab={setTab}
          />
        ))}
      </div>

<<<<<<< Updated upstream
        {/* Bookings */}
        <div className="grid md:grid-cols-2 gap-4 p-4">
          {isLoading ? (
            <div className="col-span-full flex justify-center items-center py-16">
              <Loading />
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-16">
              <p className="text-red-600">Error fetching bookings.</p>
            </div>
          ) : filteredBookings.length ? (
            filteredBookings.map((b) => (
              <BookingCard
                key={b._id}
                b={b}
                getBookingType={getBookingType}
                setSelectedBooking={setSelectedBooking}
                setCancelBooking={setCancelBooking}
                setFeedbackBooking={setFeedbackBooking}
                handleDownloadReceipt={handleDownloadReceipt}
                handleCompletePayment={handleCompletePayment}
                handleExtendBooking={handleExtendBooking}
                handleRebook={handleRebook}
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
              Are you sure you want to cancel this booking?
            </p>
            <div className="flex justify-end gap-2 mt-4">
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
            <p className="mb-4">
              How was your experience with{' '}
              <strong>{feedbackBooking.entity_id?.name || 'the venue'}</strong>?
            </p>
            <div className="flex gap-2 justify-center my-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`cursor-pointer text-3xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>
            <textarea
              className="w-full border p-2 rounded-md text-sm"
              rows="4"
              placeholder="Write your feedback..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setFeedbackBooking(null)}>
                Cancel
              </Button>
              <Button disabled={isSubmittingFeedback} onClick={handleSubmitFeedback}>
                {isSubmittingFeedback ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </Modal>
=======
      {/* Filters */}
      <div className="px-3 sm:px-4 pb-3 flex flex-wrap gap-2">
        {BOOKING_FILTER_TYPES.map((type) => (
          <FilterButton
            key={type}
            label={type}
            currentFilter={filter}
            setFilter={setFilter}
          />
        ))}
      </div>

      {/* Bookings Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 sm:p-4">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-10">
            <Loading />
          </div>
        ) : error ? (
          <p className="text-center text-red-500 col-span-full">
            Error fetching bookings.
          </p>
        ) : filteredBookings.length ? (
          filteredBookings.map((b) => (
            <BookingCard
              key={b._id}
              b={b}
              getBookingType={getBookingType}
              setSelectedBooking={setSelectedBooking}
              setCancelBooking={setCancelBooking}
              setFeedbackBooking={setFeedbackBooking}
              handleDownloadReceipt={handleDownloadReceipt}
              handleCompletePayment={handleCompletePayment}
              handleExtendBooking={handleExtendBooking}
              handleRebook={handleRebook}
            />
          ))
        ) : (
          <NoData />
>>>>>>> Stashed changes
        )}
      </div>

<<<<<<< Updated upstream
        {/* Redeem Points Modal */}
        {redeemModalBooking && (
          <Modal title="Redeem Points" onClose={() => setRedeemModalBooking(null)}>
            <p className="mb-2">You have <strong>{availablePoints || 0}</strong> points available.</p>
            <p className="mb-4">Total Amount: <strong>₹{bookingTotalAmount || 0}</strong></p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRedeemModalBooking(null)}>
                Cancel
              </Button>
              <Button onClick={handleRedeem} disabled={redeeming}>
                {redeeming ? 'Redeeming...' : 'Redeem Points'}
              </Button>
            </div>
          </Modal>
        )}
=======
      {/* Cancel Modal */}
      {cancelBooking && (
        <Modal title="Cancel Booking?" onClose={() => setCancelBooking(null)}>
          <p className="text-sm text-gray-600 mb-4">
            Are you sure you want to cancel booking?
          </p>
          <div className="flex flex-col sm:flex-row justify-end gap-2">
            <Button variant="outline" onClick={() => setCancelBooking(null)}>
              No
            </Button>
            <Button
              variant="destructive"
              disabled={isCancelling}
              onClick={handleCancelBooking}
            >
              {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
            </Button>
          </div>
        </Modal>
      )}

      {/* Feedback Modal */}
      {feedbackBooking && (
        <Modal
          title="Share Your Feedback"
          onClose={() => setFeedbackBooking(null)}
        >
          <p className="text-center text-sm mb-3">
            How was your experience with{' '}
            <strong>
              {feedbackBooking.entity_id?.name || 'the venue'}
            </strong>
            ?
          </p>

          <div className="flex gap-2 justify-center my-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`cursor-pointer text-3xl ${
                  star <= rating ? 'text-yellow-400' : 'text-gray-300'
                }`}
                onClick={() => setRating(star)}
              >
                ★
              </span>
            ))}
          </div>

          <textarea
            className="w-full border p-2 rounded-md text-sm mb-4"
            rows="3"
            placeholder="Write your feedback..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />

          <div className="flex flex-col sm:flex-row justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setFeedbackBooking(null)}
            >
              Cancel
            </Button>
            <Button
              disabled={isSubmittingFeedback}
              onClick={handleSubmitFeedback}
            >
              {isSubmittingFeedback ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </Modal>
      )}

      {/* Redeem Points Modal */}
      {redeemModalBooking && (
        <Modal
          title="Redeem Points"
          onClose={() => setRedeemModalBooking(null)}
        >
          <p className="text-sm mb-2 text-center">
            You have <strong>{availablePoints}</strong> points available.
          </p>
          <p className="text-sm mb-4 text-center">
            Total Amount: <strong>₹{bookingTotalAmount}</strong>
          </p>

          <div className="flex justify-center">
            <Button onClick={handleRedeem} disabled={redeeming}>
              {redeeming ? 'Redeeming...' : 'Redeem Points'}
            </Button>
          </div>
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
>>>>>>> Stashed changes

};

export default MyBooking;