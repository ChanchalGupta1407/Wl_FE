import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Card } from './ui/card';
import Icon from '../../components/Icon/Icon';
import toastService from '../../utils/toastService';
import { useShare } from '../../hooks/useShare';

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
  handleRescheduleBooking,
  onFinishBooking,
  handleCallWaiter,
  callingWaiterFor,
  userRole,
}) {
  const bookingType = getBookingType(b);
  const [canShowExtendBooking, setCanShowExtendBooking] = useState(false);
  const [remainingTime, setRemainingTime] = useState(null);
  const [showWarning, setShowWarning] = useState(false);

  const { handleShare } = useShare();

  const handleShareClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const start = new Date(b.starts_at);
    const end = b.ends_at ? new Date(b.ends_at) : null;
    const dateStr = start.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const startTime = start.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    let timeStr = startTime;
    if (end) {
      const endTime = end.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      timeStr = `${startTime} – ${endTime}`;
    }

    const workspaceName = b.entity_id?.name || 'Workspace';
    const workspaceId = b.entity_id?._id || b.entity_id;
    const address = b.entity_id?.address?.formattedAddress || 'Location not specified';

    const shareText = `Check out this workspace "${workspaceName}" 👇\n📅 Date: ${dateStr}\n⏰ Time: ${timeStr}\n📍 Location: ${address}\n🪑 Guests: ${b.no_of_guests || 1} guest(s)\n🏨 Booking Type: ${b.booking_type || 'Workspace'}\n💰 Total Paid: ₹${b.total_price || 0}\n\nBook your spot here:`;

    handleShare({
      title: `Workspace Booking at ${workspaceName}`,
      text: shareText,
      url: `${window.location.origin}/workspace/${workspaceId}`,
    });
  };

  useEffect(() => {
    if (!b?.ends_at || !b?.starts_at) return;
    const bookingEndDateTime = new Date(b.ends_at);
    const bookingStartDateTime = new Date(b.starts_at);
    const thirtyMinBeforeEnd = new Date(bookingEndDateTime.getTime() - 30 * 60 * 1000);
    const fifteenMinBeforeEnd = new Date(bookingEndDateTime.getTime() - 15 * 60 * 1000);

    const interval = setInterval(() => {
      const now = new Date();
      const hasStarted = now >= bookingStartDateTime;
      const isNotEnded = now < bookingEndDateTime;
      const isWithinLast30Min = now >= thirtyMinBeforeEnd;
      const isWithinLast15Min = now >= fifteenMinBeforeEnd;
      const isValidStatus = b.booking_status !== 'CANCELLED' && b.booking_status !== 'COMPLETED';

      // Only show timers and extension stuff if the booking has actually started
      if (hasStarted && isNotEnded) {
        if (bookingType === 'active' || (isWithinLast30Min && isValidStatus)) {
          setRemainingTime(bookingEndDateTime - now);
        } else {
          setRemainingTime(null);
        }

        if (isWithinLast30Min && isValidStatus) {
          setCanShowExtendBooking(true);
          setShowWarning(isWithinLast15Min);
        } else {
          setCanShowExtendBooking(false);
          setShowWarning(false);
        }
      } else {
        setCanShowExtendBooking(false);
        setRemainingTime(null);
        setShowWarning(false);
      }

      if (now >= bookingEndDateTime) {
        setCanShowExtendBooking(false);
        setRemainingTime(null);
        setShowWarning(false);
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

  // ─── Status badge config ───
  const statusConfig = {
    pending: { label: 'Pending', bg: 'bg-amber-500', text: 'text-white', pulse: false },
    accepted: { label: 'Accepted', bg: 'bg-blue-500', text: 'text-white', pulse: false },
    confirmed: { label: 'Confirmed', bg: 'bg-teal-600', text: 'text-white', pulse: false },
    active: { label: 'Active', bg: 'bg-emerald-500', text: 'text-white', pulse: true },
    upcoming: { label: 'Upcoming', bg: 'bg-purple-500', text: 'text-white', pulse: false },
    completed: { label: 'Completed', bg: 'bg-gray-500', text: 'text-white', pulse: false },
    cancelled: { label: 'Cancelled', bg: 'bg-red-500', text: 'text-white', pulse: false },
  };

  const status = statusConfig[bookingType] || {
    label: bookingType || 'Unknown',
    bg: 'bg-gray-500',
    text: 'text-white',
    pulse: false,
  };

  const heroImage = b.entity_id?.images?.[0];
  const workspaceName = b.entity_id?.name || 'Workspace';
  const workspaceId = b.entity_id?._id || b.entity_id;
  const address = b.entity_id?.address?.formattedAddress;

  // Coordinates for Get Directions
  const lat = b.entity_id?.latitude ?? b.entity_id?.location?.coordinates?.[1];
  const lng = b.entity_id?.longitude ?? b.entity_id?.location?.coordinates?.[0];
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  // Format date/time nicely
  const formatDateTimeRange = () => {
    if (!b.starts_at) return 'Date not set';
    const start = new Date(b.starts_at);
    const end = b.ends_at ? new Date(b.ends_at) : null;

    const dateStr = start.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const startTime = start.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    if (end) {
      const endTime = end.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      // Check if same day
      const sameDay = start.toDateString() === end.toDateString();
      if (sameDay) {
        return `${dateStr}, ${startTime} – ${endTime}`;
      }
      const endDateStr = end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return `${dateStr} ${startTime} – ${endDateStr} ${endTime}`;
    }
    return `${dateStr}, ${startTime}`;
  };

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col">
      {/* ─── Image Section ─── */}
      <div className="relative w-full h-[160px] sm:h-[180px] overflow-hidden">
        {heroImage ? (
          <Link to={`/workspace/${workspaceId}`}>
            <img
              src={heroImage}
              alt={workspaceName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </Link>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
            <Icon name="ImageGallery" className="w-14 h-14 text-gray-300" />
          </div>
        )}

        {/* Status badge overlay */}
        <span
          className={`absolute top-3 left-3 ${status.bg} ${status.text} text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1`}
        >
          {status.pulse && (
            <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse" />
          )}
          {status.label}
        </span>

        {/* Remaining time badge (top-right) */}
        {remainingTime && (
          <span className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            ⏱ {formatTime(remainingTime)}
          </span>
        )}
      </div>

      {/* ─── Info Section ─── */}
      <div className="flex flex-col flex-1 p-4 pt-3">
        {/* Workspace Name */}
        <Link to={`/workspace/${workspaceId}`} className="group/title">
          <h3 className="font-bold text-gray-900 text-[15px] leading-tight truncate group-hover/title:text-teal-700 transition-colors">
            {workspaceName}
          </h3>
        </Link>

        {/* Location */}
        <div className="flex items-center gap-1.5 relative right-3 text-gray-500 text-[13px]">
          <Icon name="MapPin" className="w-10 h-10 shrink-0" />
          <span className="truncate">{address || 'Location not specified'}</span>
          {hasCoords && address && ['active', 'upcoming', 'confirmed'].includes(bookingType) && (
            <a
              href={`https://www.google.com/maps?q=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#0d9488] underline whitespace-nowrap shrink-0"
            >
              Get Directions
            </a>
          )}
        </div>

        {/* Date & Time */}
        <div className="flex items-center gap-1.5 relative right-1.5 text-gray-600 text-[13px]">
          <Icon name="CalenderIcon" className="w-8 h-8 shrink-0" />
          <span>{formatDateTimeRange()}</span>
        </div>

        {/* Booking detail pills */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {b.booking_name && (
            <span className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 text-gray-600 text-xs px-2.5 py-1 rounded-full">
              {b.booking_name}
            </span>
          )}
          {b.booking_type && (
            <span className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 text-gray-600 text-xs px-2.5 py-1 rounded-full">
              {b.booking_type}
            </span>
          )}
          {b.no_of_guests > 0 && (
            <span className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 text-gray-600 text-xs px-2.5 py-1 rounded-full">
              <Icon name="UserGroup" className="w-3.5 h-3.5" />
              {b.no_of_guests} guest{b.no_of_guests !== 1 ? 's' : ''}
            </span>
          )}
          {b.durationType && (
            <span className="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 text-teal-700 text-xs px-2.5 py-1 rounded-full">
              {b.durationType}
            </span>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1 min-h-[8px]" />

        {/* ─── Extend / Warning Banner ─── */}
        {(bookingType === 'active' || bookingType === 'confirmed') &&
          (bookingType === 'active' || canShowExtendBooking) && (
            <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200">
              {showWarning && (
                <p className="text-xs text-red-500 mb-2">
                  ⚠️ Your booking ends in {Math.ceil(remainingTime / 60000)} min
                  {Math.ceil(remainingTime / 60000) !== 1 ? 's' : ''}. Please extend or finish.
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  className="flex-1 bg-[#0d9488] text-white hover:bg-[#0d9488]/90 text-xs"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleExtendBooking(b, userRole === 'professional');
                  }}
                >
                  Extend
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onFinishBooking(b);
                  }}
                >
                  Finish Booking
                </Button>
              </div>
            </div>
          )}

        {/* ─── Footer Bar & Actions ─── */}
        <div className="flex flex-col gap-3 mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between">
            {/* Price */}
            <div className="text-left">
              {b.total_price > 0 ? (
                <>
                  <div className="text-teal-700 font-bold text-base leading-tight">
                    ₹{b.total_price.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-gray-400 leading-tight">Total paid</div>
                </>
              ) : (
                <span className="text-xs text-gray-400 italic">Free booking</span>
              )}
            </div>

            {/* Primary CTA */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                className="flex items-center justify-center p-2 bg-gray-50 text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-100 transition shadow-sm"
                onClick={handleShareClick}
                title="Share Booking"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                  <polyline points="16 6 12 2 8 6"></polyline>
                  <line x1="12" y1="2" x2="12" y2="15"></line>
                </svg>
              </button>
              <button
                size="card"
                className="shadow-sm bg-primary py-2 px-4 rounded-lg text-xs md:text-sm text-white"
                onClick={() => setSelectedBooking(b)}
              >
                View Details
              </button>
            </div>
          </div>

          {/* ─── Secondary Actions ─── */}
          {bookingType === 'active' && handleCallWaiter && (
            <div className="flex flex-wrap items-center justify-end gap-2 w-full mt-1">
              <Button
                variant="outline"
                disabled={callingWaiterFor === b._id}
                className="min-h-[44px] px-4 text-sm border-[#0d9488] text-[#0d9488] hover:bg-teal-50 flex-1 sm:flex-none disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={() => handleCallWaiter(b._id)}
              >
                {callingWaiterFor === b._id ? 'Calling…' : '🙋 Call Waiter'}
              </Button>
            </div>
          )}
          {bookingType !== 'pending' && bookingType !== 'active' && (
            <div className="flex flex-wrap items-center justify-end gap-2 w-full mt-1">
              {bookingType === 'pending' && (
                <>
                  <Button
                    size="sm"
                    variant="default"
                    className="text-xs flex-1 sm:flex-none"
                    onClick={() => handleCompletePayment(b)}
                  >
                    Complete Payment
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs border-red-200 text-red-600 hover:bg-red-50 flex-1 sm:flex-none"
                    onClick={() => setCancelBooking(b)}
                  >
                    Cancel
                  </Button>
                </>
              )}

              {(bookingType === 'accepted' ||
                bookingType === 'upcoming' ||
                bookingType === 'confirmed') && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs border-red-200 text-red-600 hover:bg-red-50 flex-1 sm:flex-none"
                    onClick={() => setCancelBooking(b)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs flex-1 sm:flex-none"
                    onClick={() => handleRescheduleBooking(b)}
                  >
                    Reschedule
                  </Button>
                </>
              )}

              {bookingType === 'completed' && (
                <>
                  {!b?.hasFeedback && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs flex-1 sm:flex-none"
                      onClick={() => setFeedbackBooking(b)}
                    >
                      ✍️ Feedback
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs flex-1 sm:flex-none"
                    onClick={() => handleRebook(b)}
                  >
                    Rebook
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
});

export default BookingCard;
