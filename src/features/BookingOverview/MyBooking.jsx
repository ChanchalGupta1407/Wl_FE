import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
  useRedeemPointsMutation,
  useGetUserBookingsByTypeQuery,
  useUpdateBookingStatusMutation,
  useCallWaiterMutation,
  bookingApi,
} from '../../store/services/bookingApi';
import { getSocket } from '../../utils/socketService';
import BookingHeader from '../../components/BookingHeader';
import BookingCard from './BookingCard';
import Modal from '../../components/Modal';
import ReceiptModal from '../../components/ReceiptModal';
import TabButton from '../../components/TabButton';
import FilterButton from '../../components/FilterButton';
import BookingPopup from '../../features/BookingOverview/BookingModal';
import { BOOKING_STATUS_TABS, BOOKING_FILTER_TYPES } from '../../constants/bookingConstants';
import { downloadReceipt, toLocalISODate } from '../../utils/helperFunctions';
import nodata from '/nodata.jpg';
import Loading from '../../components/Loading';
import BookingSkeleton from '../../components/skeletons/BookingSkeleton';
import toastService from '../../utils/toastService';
import Button from '../../components/common/Button';

import DashboardHeader from '../../components/DashboardHeader';
import Wishlist from './Wishlist';

const MyBooking = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [updateBookingStatus, { isLoading: isFinishing }] = useUpdateBookingStatusMutation();
  const [finishModalBooking, setFinishModalBooking] = useState(null);

  const [tab, setTab] = useState('all');
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelBooking, setCancelBooking] = useState(null);
  const [feedbackBooking, setFeedbackBooking] = useState(null);

  // Time state to force UI re-evaluation of booking statuses (e.g., upcoming -> active)
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // refresh every minute
    return () => clearInterval(timer);
  }, []);

  const [redeemModalBooking, setRedeemModalBooking] = useState(null);
  const [availablePoints, setAvailablePoints] = useState(0);
  const [redeeming, setRedeeming] = useState(false);
  const [bookingTotalAmount, setBookingTotalAmount] = useState(0);
  const [extendBookingData, setExtendBookingData] = useState(null);
  const [rescheduleBookingData, setRescheduleBookingData] = useState(null);
  const [professionalExtendData, setProfessionalExtendData] = useState(null);
  const [refundType, setRefundType] = useState('credits'); // 'credits' or 'payment_method'

  const [ratings, setRatings] = useState({
    workspaceExperience: 0,
    foodExperience: 0,
    overallExperience: 0,
  });
  const [feedback, setFeedback] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();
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
  const [callWaiterMutation] = useCallWaiterMutation();
  const [callingWaiterFor, setCallingWaiterFor] = useState(null);

  // Booking Type Helper
  const getBookingType = useCallback(
    (booking) => {
      const now = currentTime;
      const bookingStartDate = new Date(booking.starts_at);
      const bookingEndDate = new Date(booking.ends_at);

      const { booking_status } = booking;

      if (booking_status === 'COMPLETED') return 'completed';
      if (booking_status === 'CANCELLED') return 'cancelled';
      if (booking_status === 'PENDING') return 'pending';

      // Check time for active/completed status before returning confirmed/upcoming
      if (now >= bookingStartDate && now <= bookingEndDate) return 'active';
      if (now > bookingEndDate) return 'completed';

      if (booking_status === 'CONFIRMED') return 'confirmed';

      // If the booking is 'ACCEPTED' and not yet active or completed by date
      if (booking_status === 'ACCEPTED' && now < bookingStartDate) return 'upcoming';

      return 'upcoming'; // All other statuses are considered upcoming
    },
    [currentTime],
  );

  // Normalize booking status for filtering
  const getBookingTabStatus = (booking) => {
    const status = booking.booking_status?.toLowerCase();
    if (status === 'confirmed' || status === 'accepted') return 'confirmed';
    if (status === 'cancelled') return 'cancelled';
    if (status === 'completed') return 'completed';
    return '';
  };

  // Listen to WebSockets for real-time booking updates (distinct events)
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onCreated = (data) => {
      dispatch(bookingApi.util.invalidateTags(['UserBookings']));
      toastService.success(`New booking at ${data.entityName || 'workspace'} confirmed! 🎉`);
    };

    const onCancelled = (data) => {
      dispatch(bookingApi.util.invalidateTags(['UserBookings']));
      const refundMsg =
        data.refundAmount > 0
          ? ` Refund of ₹${data.refundAmount} (${data.refundPercentage}%) initiated.`
          : '';
      toastService.info(`Booking at ${data.entityName || 'workspace'} cancelled.${refundMsg}`);
    };

    const onExtended = (data) => {
      dispatch(bookingApi.util.invalidateTags(['UserBookings']));
      const endTime = data.newEndsAt
        ? new Date(data.newEndsAt).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          })
        : '';
      toastService.success(
        `Booking at ${data.entityName || 'workspace'} extended${endTime ? ` to ${endTime}` : ''} ⏱️`,
      );
    };

    const onCompleted = (data) => {
      dispatch(bookingApi.util.invalidateTags(['UserBookings']));
      toastService.info(`Your booking at ${data.entityName || 'workspace'} is now completed.`);
    };

    const onStatusChanged = (data) => {
      dispatch(bookingApi.util.invalidateTags(['UserBookings']));
      const status = data.newStatus || data.booking?.booking_status || 'updated';
      toastService.info(
        `Booking at ${data.entityName || 'workspace'} is now ${status.toLowerCase()}.`,
      );
    };

    const onReminder = (data) => {
      const mins = data.minutesLeft || 0;
      if (data.reminderType === 'startingSoon') {
        toastService.info(
          `🔔 Your booking at ${data.entityName || 'workspace'} starts in ${mins} minutes!`,
        );
      } else if (data.reminderType === 'endingSoon') {
        toastService.warning(
          `⏰ Your booking at ${data.entityName || 'workspace'} ends in ${mins} minutes!`,
        );
        // Refresh bookings so extend/finish UI appears
        dispatch(bookingApi.util.invalidateTags(['UserBookings']));
      }
    };

    socket.on('booking:created', onCreated);
    socket.on('booking:cancelled', onCancelled);
    socket.on('booking:extended', onExtended);
    socket.on('booking:completed', onCompleted);
    socket.on('booking:statusChanged', onStatusChanged);
    socket.on('booking:reminder', onReminder);

    return () => {
      socket.off('booking:created', onCreated);
      socket.off('booking:cancelled', onCancelled);
      socket.off('booking:extended', onExtended);
      socket.off('booking:completed', onCompleted);
      socket.off('booking:statusChanged', onStatusChanged);
      socket.off('booking:reminder', onReminder);
    };
  }, [dispatch]);

  // Filter bookings by selected tab and filter type
  const filteredBookings = useMemo(
    () => {
      const getStatusPriority = (type) => {
        switch (type) {
          case 'active': return 1;
          case 'upcoming': return 2;
          case 'confirmed': return 3;
          case 'pending': return 4;
          case 'completed': return 5;
          case 'cancelled': return 6;
          default: return 7;
        }
      };

      return [...bookings]
        .filter((b) => tab === 'all' || getBookingTabStatus(b) === tab)
        .filter(
          (b) => filter === 'all' || b.booking_name?.toLowerCase().includes(filter.toLowerCase()),
        )
        .sort((a, b) => {
          if (tab === 'all') {
            const priorityA = getStatusPriority(getBookingType(a));
            const priorityB = getStatusPriority(getBookingType(b));
            if (priorityA !== priorityB) {
              return priorityA - priorityB;
            }
          }
          // Maintain original backend sort order for identical priorities
          return 0;
        });
    },
    [bookings, filter, tab, getBookingType],
  );

  // Feedback
  const handleCloseFeedbackModal = () => {
    setFeedbackBooking(null);
    setRatings({
      workspaceExperience: 0,
      foodExperience: 0,
      overallExperience: 0,
    });
    setFeedback('');
  };

  const handleSubmitFeedback = async () => {
    try {
      await submitFeedbackMutation({
        userId,
        bookingId: feedbackBooking._id,
        feedbackText: feedback,
        ratings,
      }).unwrap();
      toastService.success('Feedback submitted successfully!');
      handleCloseFeedbackModal();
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
      const result = await cancelBookingMutation({
        bookingId: cancelBooking._id,
        refund_type: refundType,
      }).unwrap();

      if (result?.refund?.amount > 0) {
        toastService.success(
          `Booking cancelled! ₹${result.refund.amount} (${result.refund.percentage}%) will be ${refundType === 'payment_method' ? 'refunded to your payment method' : 'added as credits'}.`,
        );
      } else {
        toastService.success('Booking cancelled successfully!');
      }
      setCancelBooking(null);
      setRefundType('credits');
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

  const handleCallWaiter = async (bookingId) => {
    // Tracked per booking so only the tapped card shows a busy state, and a double-tap
    // cannot fire a second request while the first is in flight.
    if (callingWaiterFor) return;
    setCallingWaiterFor(bookingId);
    try {
      await callWaiterMutation(bookingId).unwrap();
      toastService.success('Waiter notified — someone will be with you shortly.');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to call waiter. Please try again.');
    } finally {
      setCallingWaiterFor(null);
    }
  };
  const handleExtendBooking = (booking, isProfessional, hours) => {
    setSelectedBooking(null);

    let newEndDate = toLocalISODate(new Date(booking.ends_at));
    let newEndTime = new Date(booking.ends_at).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    if (hours) {
      const currentEnd = new Date(booking.ends_at);
      const newEnd = new Date(currentEnd.getTime() + hours * 60 * 60 * 1000);

      const year = newEnd.getFullYear();
      const month = String(newEnd.getMonth() + 1).padStart(2, '0');
      const day = String(newEnd.getDate()).padStart(2, '0');
      newEndDate = `${year}-${month}-${day}`;

      newEndTime = newEnd.toTimeString().slice(0, 5);
    }

    const startsAtDate = new Date(booking.starts_at);

    setExtendBookingData({
      isExtension: true,
      bookingId: booking._id,

      booking_start_date: toLocalISODate(startsAtDate),
      booking_start_time: startsAtDate.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      booking_end_date: newEndDate,
      booking_end_time: newEndTime,

      no_of_guests: booking.no_of_guests,
      booking_name: booking.booking_name,
      booking_purpose: booking.booking_purpose,
      booking_type: booking.booking_type,
      durationType: booking.durationType || 'hourly',
      table_no: booking.table_no || [],

      workspace: {
        entity_id: booking.entity_id?._id || booking.entity_id,
        name: booking.entity_id?.name,
        pricePerHour: booking.entity_id?.pricePerHour !== undefined && booking.entity_id?.pricePerHour !== null ? booking.entity_id.pricePerHour : 150,
        weeklyAvailability: booking.entity_id?.weeklyAvailability,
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
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Your schedule is clear</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        Ready to book your next workspace? You currently have no {tab} bookings
        {filter !== 'all' && ` for ${filter}`}.
      </p>
      <Button className="bg-[#0d9488] !text-white px-6 py-1.5" onClick={() => navigate('/workspace')}>
        Create a Booking
      </Button>
    </div>
  );

  const handleRescheduleBooking = (booking) => {
    setCancelBooking(null);

    const startsAtDate = new Date(booking.starts_at);
    let endInfo = {};
    if (booking.ends_at) {
      const endsAtDate = new Date(booking.ends_at);
      endInfo = {
        booking_end_date: toLocalISODate(endsAtDate),
        booking_end_time: endsAtDate.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      };
    }

    setRescheduleBookingData({
      ...booking,
      isReschedule: true,
      bookingId: booking._id,
      booking_start_date: toLocalISODate(startsAtDate),
      booking_start_time: startsAtDate.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      ...endInfo,
    });
  };

  // Confirm Finish Booking
  const handleConfirmFinish = async () => {
    if (!finishModalBooking) return;
    try {
      await updateBookingStatus({
        bookingId: finishModalBooking._id,
        status: 'COMPLETED',
      }).unwrap();
      toastService.success('Booking finished successfully!');
      setFinishModalBooking(null);
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to finish booking.');
    }
  };

  return (
    <>
      <DashboardHeader title="My Bookings" />
      <div className="w-full bg-gray-50 min-h-screen pt-[0px] lg:pt-0">
        {/* Header for Mobile: Tabs and Filter */}
        <div className="bg-white border-b border-gray-200 shadow-sm w-full relative z-[10]">
          <div className="p-2 sm:p-3 flex flex-col gap-2 sm:gap-3">
            {/* Top Row: Scrollable Tabs + Create Button */}
            <div className="flex flex-row justify-between items-center w-full gap-2">
              <div className="flex w-full overflow-x-auto bg-gray-50 rounded-lg p-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] gap-1.5 items-center">
                {BOOKING_STATUS_TABS.map((status) => (
                  <TabButton
                    key={status}
                    label={status}
                    currentTab={tab}
                    setTab={setTab}
                    tabKey={status}
                    size="sm"
                    className="rounded-full text-[10px] sm:text-xs"
                  />
                ))}
              </div>
              <Button
                size="sm"
                className="bg-[#0d9488] text-white text-xs sm:text-sm whitespace-nowrap px-3 py-1.5 sm:px-4 sm:py-2 shrink-0 rounded-lg shadow-sm"
                onClick={() => navigate('/workspace')}
              >
                Find a Space
              </Button>
            </div>
          </div>
        </div>

        {/* Conditional Rendering for Favorites vs Bookings */}
        {tab === 'favorites' ? (
          <div className="max-w-7xl mx-auto mt-2">
            <Wishlist />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-4 sm:p-6 mt-2 max-w-7xl mx-auto">
          {isLoading ? (
            <>
              {Array.from({ length: 4 }).map((_, i) => (
                <BookingSkeleton key={i} />
              ))}
            </>
          ) : error ? (
            <div className="col-span-full text-center py-16">
              <p className="text-red-500">Error fetching bookings.</p>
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
                handleRescheduleBooking={handleRescheduleBooking}
                onFinishBooking={setFinishModalBooking}
                handleCallWaiter={handleCallWaiter}
                callingWaiterFor={callingWaiterFor}
                userRole={userRole}
              />
            ))
          ) : (
            <NoData />
          )}
          </div>
        )}

        {/* Finish Booking Confirmation Modal */}
        {finishModalBooking && (
          <Modal
            title="Finish Booking Early?"
            onClose={() => setFinishModalBooking(null)}
            className="px-4 sm:px-6"
          >
            <div className="flex flex-col">
              <p className="text-gray-700 text-[15px] mb-5">
                Are you sure you want to finish this booking early?
              </p>

              <div className="p-3 sm:p-4 flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="text-sm text-gray-600">
                  <span className="font-medium block mb-0.5 text-orange-800">Note:</span>
                  This will mark the booking as completed automatically. You won't be able to extend
                  or resume it after this.
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <Button
                  className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  onClick={() => setFinishModalBooking(null)}
                  disabled={isFinishing}
                >
                  Keep Booking
                </Button>
                <Button
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#0d9488] rounded-lg shadow-sm hover:opacity-90 transition-opacity"
                  onClick={handleConfirmFinish}
                  disabled={isFinishing}
                >
                  {isFinishing ? 'Finishing...' : 'Yes, Finish Booking'}
                </Button>
              </div>
            </div>
          </Modal>
        )}

        {/* ... (existing Cancel Modal, Feedback Modal, etc.) */}

        {/* Cancel Modal */}
        {cancelBooking && (
          <Modal
            title="Cancel Booking?"
            onClose={() => {
              setCancelBooking(null);
              setRefundType('credits');
            }}
            className="px-3 sm:px-6"
          >
            <p className="text-base text-gray-600 relative bottom-1">
              Are you sure you want to cancel this booking?
            </p>
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-sm text-gray-700">
              <p className="font-semibold mb-1">Cancellation Rules:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>100% refund if cancelled 24+ hours before start time.</li>
                <li>75% refund if cancelled 12–24 hours before.</li>
                <li>50% refund if cancelled 6–12 hours before.</li>
                <li>25% refund if cancelled 2–6 hours before.</li>
                <li>No refund if cancelled less than 2 hours before.</li>
              </ul>
              <p className="mt-2 text-xs text-gray-500">
                Points redeemed will be returned to your account.
              </p>
            </div>

            {/* Refund Type Selector */}
            {cancelBooking.total_price > 0 && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm">
                <p className="font-semibold mb-2 text-gray-700">Refund as:</p>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="refundType"
                      value="credits"
                      checked={refundType === 'credits'}
                      onChange={(e) => setRefundType(e.target.value)}
                      className="accent-[var(--color-primary)]"
                    />
                    <span>Credits</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="refundType"
                      value="payment_method"
                      checked={refundType === 'payment_method'}
                      onChange={(e) => setRefundType(e.target.value)}
                      className="accent-[var(--color-primary)]"
                    />
                    <span>Original Payment Method</span>
                  </label>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-9">
              <Button
                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setCancelBooking(null);
                  setRefundType('credits');
                }}
              >
                No
              </Button>
              <Button
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0d9488] rounded-lg shadow-sm hover:opacity-90 transition-opacity"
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
          <Modal title="Share Your Feedback" onClose={handleCloseFeedbackModal}>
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
              <Button variant="outline" onClick={handleCloseFeedbackModal}>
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

        {rescheduleBookingData && (
          <BookingPopup
            workspace={{
              ...rescheduleBookingData.entity_id,
              entity_id: rescheduleBookingData.entity_id?._id || rescheduleBookingData.entity_id,
            }}
            prefilledData={rescheduleBookingData}
            onClose={() => setRescheduleBookingData(null)}
          />
        )}
      </div>
    </>
  );
};

export default MyBooking;
