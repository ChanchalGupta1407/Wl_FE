import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
  useRedeemPointsMutation,
  useGetUserBookingsByTypeQuery,
  useExtendBookingHoursMutation,
} from '../../store/services/bookingApi';
import BookingHeader from '../../components/BookingHeader';
import BookingCard from './BookingCard';
import Modal from '../../components/Modal';
import ReceiptModal from '../../components/ReceiptModal';
import TabButton from '../../components/TabButton';
import FilterButton from '../../components/FilterButton';
import BookingPopup from '../../features/BookingOverview/BookingModal';
import { BOOKING_STATUS_TABS, BOOKING_FILTER_TYPES } from '../../constants/bookingConstants';
import { downloadReceipt } from '../../utils/helperFunctions';
import nodata from '/nodata.jpg';
import Loading from '../../components/Loading';
import toastService from '../../utils/toastService';
import Button from '../../components/common/Button';

import DashboardHeader from '../../components/DashboardHeader';

const MyBooking = () => {
  const [tab, setTab] = useState('confirmed');
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelBooking, setCancelBooking] = useState(null);
  const [feedbackBooking, setFeedbackBooking] = useState(null);

  const [redeemModalBooking, setRedeemModalBooking] = useState(null);
  const [availablePoints, setAvailablePoints] = useState(0);
  const [redeeming, setRedeeming] = useState(false);
  const [bookingTotalAmount, setBookingTotalAmount] = useState(0);
  const [extendBookingData, setExtendBookingData] = useState(null);
  const [professionalExtendData, setProfessionalExtendData] = useState(null); // New state

  const [ratings, setRatings] = useState({
    workspaceExperience: 0,
    foodExperience: 0,
    overallExperience: 0,
  });
  const [feedback, setFeedback] = useState('');

  const navigate = useNavigate();
  const userId = useSelector((store) => store.auth.user?.id);
  const userRole = useSelector((store) => store.auth.user?.role); // Get user role

  const isUpcomingOrPrevious = ['upcoming', 'previous', 'active'].includes(tab);

  const {
    data: bookings = [],
    error,
    isLoading,
  } = isUpcomingOrPrevious
    ? useGetUserBookingsByTypeQuery({ userId, type: tab }, { skip: !userId })
    : useGetUserBookingsQuery({ userId, status: tab.toUpperCase() }, { skip: !userId });

  const [cancelBookingMutation, { isLoading: isCancelling }] = useCancelBookingMutation();
  const [submitFeedbackMutation, { isLoading: isSubmittingFeedback }] = useSubmitFeedbackMutation();
  const [redeemPointsMutation, { isLoading: isRedeemPoint }] = useRedeemPointsMutation();

  // Booking Type Helper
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

  // Normalize booking status for filtering
  const getBookingTabStatus = (booking) => {
    const status = booking.booking_status?.toLowerCase();
    if (status === 'confirmed' || status === 'accepted') return 'confirmed';
    if (status === 'cancelled') return 'cancelled';
    if (status === 'completed') return 'completed';
    return '';
  };

  // Filter bookings by selected tab and filter type
  const filteredBookings = useMemo(
    () =>
      bookings
        .filter((b) => getBookingTabStatus(b) === tab)
        .filter(
          (b) => filter === 'all' || b.booking_name?.toLowerCase().includes(filter.toLowerCase()),
        ),
    [bookings, filter, tab],
  );

  // Feedback
  const handleSubmitFeedback = async () => {
    try {
      await submitFeedbackMutation({
        userId,
        bookingId: feedbackBooking._id,
        feedbackText: feedback,
        ratings,
      }).unwrap();
      toastService.success('Feedback submitted successfully!');
      setFeedbackBooking(null);
      setRatings({
        workspaceExperience: 0,
        foodExperience: 0,
        overallExperience: 0,
      });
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
    toastService.info(
      `Complete payment for booking ${booking._id} - functionality not yet implemented.`,
    );
    // In a real scenario, this would navigate to a payment page or open a payment modal
  };
  const handleExtendBooking = (booking, isProfessional, hours) => {
    setSelectedBooking(null);

    let newEndDate = booking.booking_end_date;
    let newEndTime = booking.booking_end_time;

    if (hours) {
      const currentEnd = new Date(`${booking.booking_end_date}T${booking.booking_end_time}`);
      const newEnd = new Date(currentEnd.getTime() + hours * 60 * 60 * 1000);

      const year = newEnd.getFullYear();
      const month = String(newEnd.getMonth() + 1).padStart(2, '0');
      const day = String(newEnd.getDate()).padStart(2, '0');
      newEndDate = `${year}-${month}-${day}`;

      newEndTime = newEnd.toTimeString().slice(0, 5);
    }

    setExtendBookingData({
      isExtension: true,
      bookingId: booking._id,

      booking_start_date: booking.booking_start_date,
      booking_start_time: booking.booking_start_time,
      booking_end_date: newEndDate,
      booking_end_time: newEndTime,

      no_of_guests: booking.no_of_guests,
      booking_name: booking.booking_name,
      booking_purpose: booking.booking_purpose,

      workspace: {
        entity_id: booking.entity_id?._id || booking.entity_id,
        name: booking.entity_id?.name,
        pricePerHour: booking.entity_id?.pricePerHour || 150,
      },
    });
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
      <h2 className="text-2xl font-bold text-gray mb-2">No Bookings Found</h2>
      <p className="text-gray mb-4">
        You currently have no {tab} bookings
        {filter !== 'all' && ` for ${filter}`}.
      </p>
      <Button className="bg-primary px-6 py-1.5" onClick={() => navigate('/workspace')}>
        Create a Booking
      </Button>
    </div>
  );

  // const handleRescheduleBooking = (booking) => {
  //   setCancelBooking(null);

  //   if (booking?.entity_id?._id) {
  //     navigate(`/workspace/${booking.entity_id._id}`, {
  //       state: {
  //         prefilledData: {
  //           booking_type: booking.booking_type,
  //           booking_name: booking.booking_name,
  //           no_of_guests: String(booking.no_of_guests),
  //           booking_purpose: booking.booking_purpose,
  //           specialRequest: booking.specialRequest,
  //           durationType: booking.durationType || 'hourly',

  //           booking_start_date: booking.booking_start_date,
  //           booking_start_time: booking.booking_start_time,
  //           booking_end_date: booking.booking_end_date,
  //           booking_end_time: booking.booking_end_time,
  //         },
  //         isReschedule: true,
  //         originalBookingId: booking._id,
  //       },
  //     });
  //   } else {
  //     toastService.error('Unable to reschedule. Venue information not found.');
  //   }
  // };

  return (
    <>
      <DashboardHeader title="My Bookings" />
      <div className="w-full bg-gray min-h-screen border rounded-lg shadow-md">
        {/* Tabs */}
        <div className="p-4 flex flex-wrap justify-end sm:justify-end items-center gap-2 sm:gap-3">
          {BOOKING_STATUS_TABS.map((status) => (
            <TabButton
              key={status}
              label={status}
              currentTab={tab}
              setTab={setTab}
              tabKey={status}
            />
          ))}
          <Button
            className="bg-primary px-4 py-2 ml-2 text-sm sm:text-base"
            onClick={() => navigate('/workspace')}
          >
            Create a Booking
          </Button>
        </div>

        {/* Filter */}
        <div className="p-4 flex flex-wrap gap-2 sm:gap-3">
          {BOOKING_FILTER_TYPES.map((type) => (
            <FilterButton key={type} label={type} currentFilter={filter} setFilter={setFilter} />
          ))}
        </div>

        {/* Bookings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 sm:p-4">
          {isLoading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-10 sm:py-16 text-center">
              <Loading />
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-16">
              <p className="text-danger">Error fetching bookings.</p>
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
                userRole={userRole}
              />
            ))
          ) : (
            <NoData />
          )}
        </div>

        {/* Cancel Modal */}
        {cancelBooking && (
          <Modal
            title="Cancel Booking?"
            onClose={() => setCancelBooking(null)}
            className="px-3 sm:px-6"
          >
            <p className="text-base text-gray relative bottom-1">
              Are you sure you want to cancel this booking?
            </p>
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-sm text-gray-700">
              <p className="font-semibold mb-1">Cancellation Rules:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Free cancellation up to 24 hours before start time.</li>
                <li>50% refund for cancellations within 24 hours.</li>
                <li>Points redeemed will be refunded to your account.</li>
              </ul>
            </div>
            <div className="flex justify-end gap-4 mt-9">
              <Button
                className="border border-[var(--color-red)] px-4 py-1 text-danger"
                onClick={() => setCancelBooking(null)}
              >
                No
              </Button>
              {/* <Button
                className="border border-[var(--color-primary)] px-4 py-1  bg-primary"
                variant="outline"
                onClick={() => handleRescheduleBooking(cancelBooking)}
              >
                Reschedule
              </Button> */}

              <Button
                className="px-4 py-1 bg-primary"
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
          <Modal title="Share Your Feedback" onClose={() => setFeedbackBooking(null)}>
            <p className="mb-4">
              How was your experience with{' '}
              <strong>{feedbackBooking.entity_id?.name || 'the venue'}</strong>?
            </p>
            <div className="space-y-4 my-4">
              {/* Workspace Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workspace</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={`workspace-${star}`}
                      className={`cursor-pointer text-2xl ${
                        star <= ratings.workspaceExperience ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      onClick={() => setRatings((prev) => ({ ...prev, workspaceExperience: star }))}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>

              {/* Food Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Food & Beverages
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={`food-${star}`}
                      className={`cursor-pointer text-2xl ${
                        star <= ratings.foodExperience ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      onClick={() => setRatings((prev) => ({ ...prev, foodExperience: star }))}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>

              {/* Overall Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Overall Experience
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={`overall-${star}`}
                      className={`cursor-pointer text-2xl ${
                        star <= ratings.overallExperience ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      onClick={() => setRatings((prev) => ({ ...prev, overallExperience: star }))}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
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
        )}

        {/* Redeem Points Modal */}
        {redeemModalBooking && (
          <Modal title="Redeem Points" onClose={() => setRedeemModalBooking(null)}>
            <p className="mb-2">
              You have <strong>{availablePoints || 0}</strong> points available.
            </p>
            <p className="mb-4">
              Total Amount: <strong>₹{bookingTotalAmount || 0}</strong>
            </p>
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

        {/* Receipt Modal */}
        {selectedBooking && (
          <ReceiptModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onDownload={handleDownloadReceipt}
          />
        )}

        {/* Regular User Extension Modal */}
        {extendBookingData && (
          <BookingPopup
            workspace={extendBookingData.workspace}
            prefilledData={extendBookingData}
            onClose={() => setExtendBookingData(null)}
          />
        )}
      </div>
    </>
  );
};

export default MyBooking;
