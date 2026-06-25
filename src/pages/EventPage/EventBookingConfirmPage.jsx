import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import { formatCurrency, formatDate, formatTimeRange, getEventSchedule } from './eventPageUtils';
import {
  useCalculateEventPriceMutation,
  useGetEventByIdQuery,
  useRegisterForEventMutation,
} from '../../store/services/eventApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';
import EventPaymentModal from '../../components/EventPaymentModal';

const EventBookingConfirmPage = () => {
  const PRICE_API_UNAVAILABLE_KEY = 'event_price_api_unavailable_v1';
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const currentUser = useSelector((state) => state?.auth?.user);
  const currentUserRole = String(currentUser?.role || '')
    .toLowerCase()
    .trim();
  const routeEventId =
    searchParams.get('eventId') || location.state?.eventId || location.state?.selectedEvent?._id;
  const [registerForEvent] = useRegisterForEventMutation();
  const [calculateEventPriceApi, { isLoading: isCalculatingPrice }] =
    useCalculateEventPriceMutation();
  const { data: eventResponse, isLoading: isEventLoading } = useGetEventByIdQuery(routeEventId, {
    skip: !routeEventId,
  });
  const { data: professionalProfileResponse, isLoading: isProfessionalProfileLoading } =
    useGetCurrentUserDetailsQuery(undefined, {
      skip: currentUserRole !== 'professional',
    });
  const profileUser = professionalProfileResponse?.data?.user || null;

  const event = useMemo(() => eventResponse?.data || (eventResponse?._id ? eventResponse : null), [eventResponse]);
  const schedule = useMemo(() => getEventSchedule(event || {}), [event]);
  const backTarget = event?._id ? `/events/${event._id}` : '/events';
  const backState = event?._id
    ? {
        eventType: 'public',
        action: 'join',
        eventId: event._id,
      }
    : undefined;
  const paymentUser = useMemo(
    () => ({
      ...(currentUser || {}),
      ...(profileUser || {}),
      contact_no:
        profileUser?.contact_no ||
        currentUser?.contact_no ||
        profileUser?.phone ||
        currentUser?.phone ||
        '',
    }),
    [currentUser, profileUser],
  );

  const [selectedSeats, setSelectedSeats] = useState(1);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [paymentMethod] = useState('upi');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [serverPricing, setServerPricing] = useState(null);
  const [isPriceApiUnavailable, setIsPriceApiUnavailable] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(PRICE_API_UNAVAILABLE_KEY) === '1';
  });

  const userId = currentUser?.id || currentUser?._id;
  const attendeeRecord = useMemo(() => {
    if (!event || !userId) return null;
    return (event.attendees || []).find(
      (attendee) => String(attendee.userId?._id || attendee.userId || '') === String(userId),
    );
  }, [event, userId]);
  const hasReservedEvent = Boolean(attendeeRecord);

  useEffect(() => {
    if (!currentUserRole) {
      return;
    }

    if (currentUserRole !== 'professional') {
      toastService.error('Only working professionals can join events.');
      navigate(backTarget, {
        replace: true,
        ...(backState ? { state: backState } : {}),
      });
    }
  }, [backState, backTarget, currentUserRole, navigate]);

  useEffect(() => {
    if (currentUserRole !== 'professional' || isProfessionalProfileLoading || !event?._id) {
      return;
    }

    if (String(event.hostId || '') === String(currentUser?.id || currentUser?._id || '')) {
      toastService.error(
        'You cannot join your own event with the same account. Please use a different account.',
      );
      navigate(backTarget, {
        replace: true,
        ...(backState ? { state: backState } : {}),
      });
      return;
    }

    // Profile completion check removed as per requirements, 
    // users can join events without completing their profile.
  }, [
    backState,
    backTarget,
    currentUser,
    currentUserRole,
    event,
    isProfessionalProfileLoading,
    professionalProfileResponse,
    navigate,
  ]);

  const isFreeEvent = (event?.pricingType || 'Free') === 'Free';
  const isFull = Number(event?.remainingSeats || 0) <= 0;
  const appliedCouponCode = appliedCoupon?.code || '';
  const groupingOffers = event?.visibility === 'invite_only' ? [] : [...(event?.groupingOffers || [])].sort(
    (a, b) => Number(a.people) - Number(b.people),
  );
  const bestOffer = groupingOffers
    .filter((offer) => selectedSeats >= Number(offer.people || 0))
    .sort((a, b) => Number(b.people || 0) - Number(a.people || 0))[0];
  const basePrice = Number(event?.price || 0);
  const localSeatPrice = isFreeEvent ? 0 : bestOffer ? Number(bestOffer.price || 0) : basePrice;
  const localSubtotal = selectedSeats * localSeatPrice;
  const localCouponDiscount = (() => {
    if (!appliedCoupon || isFreeEvent) return 0;
    if (appliedCoupon.discountType === 'Percentage') {
      return Math.min(
        localSubtotal,
        Math.round((localSubtotal * Number(appliedCoupon.discountValue || 0)) / 100),
      );
    }
    return Math.min(localSubtotal, Number(appliedCoupon.discountValue || 0));
  })();
  const localFinalAmount = Math.max(localSubtotal - localCouponDiscount, 0);

  useEffect(() => {
    if (!event?._id) return;
    if (isFreeEvent) {
      setServerPricing({
        seatPrice: 0,
        subtotal: 0,
        couponDiscount: 0,
        finalAmount: 0,
        groupOfferPeople: null,
      });
      return;
    }
    if (isPriceApiUnavailable) {
      setServerPricing(null);
      return;
    }

    let isCancelled = false;
    const fetchPrice = async () => {
      try {
        const response = await calculateEventPriceApi({
          eventId: event._id,
          bookedSeats: selectedSeats,
          couponCode: appliedCouponCode,
        }).unwrap();
        if (!isCancelled) {
          setServerPricing(response?.success ? (response.data || response) : null);
        }
      } catch (_error) {
        if (_error?.status === 404 || _error?.originalStatus === 404) {
          if (typeof window !== 'undefined') {
            window.sessionStorage.setItem(PRICE_API_UNAVAILABLE_KEY, '1');
          }
          setIsPriceApiUnavailable(true);
        }
        if (!isCancelled) {
          setServerPricing(null);
        }
      }
    };

    fetchPrice();
    return () => {
      isCancelled = true;
    };
  }, [
    calculateEventPriceApi,
    event?._id,
    isFreeEvent,
    selectedSeats,
    appliedCouponCode,
    isPriceApiUnavailable,
  ]);

  const effectivePrice = Number(serverPricing?.seatPrice ?? localSeatPrice);
  const subtotal = Number(serverPricing?.subtotal ?? localSubtotal);
  const couponDiscount = Number(serverPricing?.couponDiscount ?? localCouponDiscount);
  const totalAmount = Number(serverPricing?.amount ?? serverPricing?.finalAmount ?? localFinalAmount);
  const appliedGroupOfferPeople = Number(
    serverPricing?.groupOfferPeople ?? (bestOffer?.people || 0),
  );
  const hasAppliedGroupOffer = !isFreeEvent && appliedGroupOfferPeople > 0;

  const getCouponExpiryDateTime = (coupon) => {
    if (!coupon) return null;
    if (coupon.valid_until) return coupon.valid_until;
    if (coupon.expiryDateTime) return coupon.expiryDateTime;
    if (coupon.expiryDate) {
      if (coupon.expiryDate.includes('T')) return coupon.expiryDate;
      const timeStr = coupon.expiryTime || '23:59';
      return `${coupon.expiryDate}T${timeStr}:00`;
    }
    return null;
  };

  const visibleCoupons = useMemo(() => {
    if (!event?.coupons) return [];
    return event.coupons.filter((coupon) => {
      if (coupon.isHidden) return false;
      const expiryDateTime = getCouponExpiryDateTime(coupon);
      const isExpired = Boolean(
        expiryDateTime &&
        new Date(expiryDateTime) < new Date()
      );
      return coupon.isActive && !isExpired;
    });
  }, [event?.coupons]);

  if (!event && isEventLoading) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Loading event...</h1>
          <p className="mt-2 text-sm text-slate-500">Fetching latest event details from server.</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Event not found</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please open the event again before continuing with registration.
          </p>
          <Button
            type="button"
            onClick={() => navigate('/events')}
            className="mt-5 rounded-2xl bg-[#0d9488] px-6 py-3 text-white hover:bg-[#0f766e]"
          >
            Go To Events
          </Button>
        </div>
      </div>
    );
  }

  const handleApplyCoupon = async () => {
    const normalizedCode = couponCode.trim().toUpperCase();

    if (!normalizedCode) {
      toastService.error('Please enter a coupon code');
      return;
    }

    try {
      const response = await calculateEventPriceApi({
        eventId: event._id,
        bookedSeats: selectedSeats,
        couponCode: normalizedCode,
      }).unwrap();

      const pricing = response?.success ? (response.data || response) : null;
      if (pricing) {
        setServerPricing(pricing);
        const matchedCoupon = (event.coupons || []).find((item) => {
          const isCodeMatch =
            String(item?.code || '')
              .trim()
              .toUpperCase() === normalizedCode;
          if (!isCodeMatch) return false;

          const isActive = Boolean(item?.isActive);
          const expiryDateTimeStr = item?.expiryDateTime;

          let isExpired = false;
          if (expiryDateTimeStr) {
            // Handle combined string by adding IST offset if missing
            const val = expiryDateTimeStr.includes('+') ? expiryDateTimeStr : `${expiryDateTimeStr}+05:30`;
            const expiryDateTime = new Date(val);
            isExpired = !isNaN(expiryDateTime.getTime()) && expiryDateTime < new Date();
          }

          return isActive && !isExpired;
        });

        setAppliedCoupon(
          pricing.couponDetails ||
          matchedCoupon || {
            code: normalizedCode,
            isActive: true,
            source: 'eventCoupon',
          },
        );
        toastService.success(`Coupon ${normalizedCode} applied`);
        return;
      }
    } catch (error) {
      toastService.apiError(error, 'Invalid or inactive coupon code');
      return;
    }

    toastService.error('Invalid or inactive coupon code');
  };

  const handleRemoveCoupon = async () => {
    setAppliedCoupon(null);
    setCouponCode('');

    if (isFreeEvent || isPriceApiUnavailable) {
      setServerPricing(null);
      return;
    }

    try {
      const response = await calculateEventPriceApi({
        eventId: event._id,
        bookedSeats: selectedSeats,
        couponCode: '',
      }).unwrap();

      setServerPricing(response?.success ? (response.data || response) : null);
      toastService.success('Coupon removed');
    } catch {
      setServerPricing(null);
      toastService.info('Coupon removed');
    }
  };

  const completeFreeBooking = async () => {
    try {
      const res = await registerForEvent({
        eventId: event._id,
        bookedSeats: selectedSeats,
        paymentMethod: 'free',
        couponCode: appliedCouponCode,
      }).unwrap();

      toastService.success(res?.message || 'Seat confirmed for this free event.');
      navigate('/booking/my-events', {
        state: {
          activeTab: 'joined',
          joinedFilter: 'active',
        },
      });
    } catch (err) {
      toastService.apiError(err, 'Failed to confirm seat.');
    }
  };

  const proceedToPayment = () => {
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (message) => {
    setShowPaymentModal(false);
    toastService.success(message || 'Registration successful!');
    navigate('/booking/my-events', {
      state: {
        activeTab: 'joined',
        joinedFilter: 'active',
      },
    });
  };

  const handlePaymentCancel = (error) => {
    setShowPaymentModal(false);
    if (error) {
      toastService.error(error);
    }
  };

  const handleContinue = async () => {
    if (isFull) return;

    if (isFreeEvent) {
      await completeFreeBooking();
      return;
    }

    if (!paymentMethod) {
      toastService.error('Please select a payment method');
      return;
    }

    proceedToPayment();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      <div className="mx-auto max-w-7xl px-1">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() =>
              navigate(backTarget, {
                replace: true,
                ...(backState ? { state: backState } : {}),
              })
            }
            className="rounded-2xl border border-[#0d9488]/20 bg-[#0d9488] px-5 py-2 text-white"
          >
            ← Back
          </Button>
        </div>

        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm">
          <div className="bg-[#0d9488] px-6 py-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
              Registration Review
            </p>
            <h1 className="mt-2 md:text-3xl text-xl font-bold">Confirm Your Booking</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/85">
              Review seats, offers, payment method, and event details before confirming your spot.
            </p>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_0.85fr]">
            <div className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Event Snapshot</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">Event</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.title}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Venue</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.venueName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Date</p>
                    <p className="mt-1 font-semibold text-slate-900">{formatDate(schedule.date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Time</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {formatTimeRange(schedule.startTime, schedule.endTime)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Address</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {event.location?.fullAddress || event.venueAddress}
                    </p>
                  </div>
                </div>
              </section>

              {!isFreeEvent && (
                <>
                  <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                    <h2 className="text-xl font-bold text-slate-900">Coupons</h2>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        disabled={hasReservedEvent}
                        placeholder="Enter coupon code"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15 disabled:bg-slate-50 disabled:text-slate-400"
                      />
                      <Button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={isCalculatingPrice || !!appliedCoupon || hasReservedEvent}
                        className="rounded-2xl bg-[#0d9488] px-5 py-3 text-white hover:bg-[#0f766e]"
                      >
                        {isCalculatingPrice ? 'Applying...' : 'Apply'}
                      </Button>
                    </div>
                    {appliedCoupon && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
                        <div className="flex flex-col gap-1">
                          <p className="text-emerald-700">
                            {appliedCoupon.code} applied successfully.
                          </p>
                          {getCouponExpiryDateTime(appliedCoupon) ? (
                            <p className="text-xs text-emerald-600">
                              Valid until {formatDate(getCouponExpiryDateTime(appliedCoupon))}
                            </p>
                          ) : (
                            <p className="text-xs text-emerald-600">
                              No expiry
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          disabled={isCalculatingPrice}
                          className="font-semibold text-red-600 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    
                    {visibleCoupons.length > 0 && (
                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Available coupons</p>
                        <div className="grid gap-3">
                          {visibleCoupons.map((coupon) => {
                            const expiryDateTime = getCouponExpiryDateTime(coupon);
                            const isExpired = Boolean(
                              expiryDateTime &&
                              new Date(expiryDateTime) < new Date()
                            );
                            
                            const isUsable = coupon.isActive && !isExpired && !appliedCoupon;
                            
                            return (
                              <button
                                key={coupon.id || coupon.code}
                                type="button"
                                onClick={() => {
                                  if (isUsable) {
                                    setCouponCode(coupon.code);
                                  }
                                }}
                                disabled={!isUsable}
                                className={`group w-full text-left rounded-xl border transition-all ${!coupon.isActive || isExpired ? 'opacity-60 border-slate-100 bg-slate-50 cursor-not-allowed' : 'border-slate-100 bg-white hover:border-[#0d9488]/30 hover:shadow-md cursor-pointer'} p-4`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-3">
                                      <div className="rounded-lg bg-[#f0fdfa] px-3 py-1 font-mono text-sm font-bold text-[#0d9488]">
                                        {coupon.code}
                                      </div>
                                      <div className="flex gap-1">
                                        {isExpired && (
                                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-500">Expired</span>
                                        )}
                                        {!coupon.isActive && (
                                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">Inactive</span>
                                        )}
                                      </div>
                                    </div>
                                    {expiryDateTime && !isExpired ? (
                                      <p className="text-xs text-slate-500 font-medium">
                                        Valid until {formatDate(expiryDateTime)}
                                      </p>
                                    ) : !isExpired ? (
                                      <p className="text-xs text-slate-500 font-medium">
                                        No expiry
                                      </p>
                                    ) : null}
                                  </div>
                                  <p className="text-sm font-bold text-slate-900">
                                    {coupon.discountType === 'Percentage'
                                      ? `${coupon.discountValue}% OFF`
                                      : `${formatCurrency(coupon.discountValue)} OFF`}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>

            <aside className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-[#f8fffe] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">Booking Summary</h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      isFull ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {/* {isFull ? 'Event Full' : `${event.remainingSeats} seats left`} */}
                    {isFull ? 'Sold Out' : `limited seats left`}
                  </span>
                </div>

                <div className="mt-5 rounded-2xl bg-white p-4">
                  <p className="text-sm text-slate-500">Seats</p>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedSeats((prev) => Math.max(prev - 1, 1))}
                      disabled={selectedSeats === 1 || hasReservedEvent}
                      className="h-10 w-10 rounded-xl border border-slate-300 text-lg font-bold disabled:opacity-50"
                    >
                      -
                    </button>
                    <div className="min-w-[68px] rounded-xl border border-slate-200 px-4 py-2 text-center text-lg font-bold text-slate-900">
                      {selectedSeats}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSeats((prev) =>
                          Math.min(prev + 1, Math.max(Number(event.remainingSeats || 1), 1)),
                        )
                      }
                      disabled={selectedSeats >= Number(event.remainingSeats || 0) || isFull || event?.visibility === 'invite_only' || hasReservedEvent}
                      className="h-10 w-10 rounded-xl border border-slate-300 text-lg font-bold disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                  {event?.visibility === 'invite_only' && (
                    <p className="mt-3 text-xs text-amber-600">
                      Invite-only events are restricted to 1 seat per user.
                    </p>
                  )}
                </div>

                <div className="mt-4 rounded-2xl bg-white p-4">
                  <div className="space-y-3 text-sm text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Price per seat</span>
                      <span className="font-semibold text-slate-900">
                        {isFreeEvent ? 'Free' : formatCurrency(effectivePrice)}
                      </span>
                    </div>
                    {hasAppliedGroupOffer && (
                      <div className="flex items-center justify-between">
                        <span>Group offer</span>
                        <span className="font-semibold text-[#0d9488]">
                          {appliedGroupOfferPeople}+ seats pricing
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        {isFreeEvent ? 'Free' : formatCurrency(subtotal)}
                      </span>
                    </div>
                    {!isFreeEvent && couponDiscount > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Coupon discount</span>
                        <span className="font-semibold text-emerald-700">
                          - {formatCurrency(couponDiscount)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                      <span>Total payable</span>
                      <span className="text-lg font-bold text-slate-900">
                        {isFreeEvent ? 'Free' : formatCurrency(totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleContinue}
                  disabled={isFull || hasReservedEvent || (!isFreeEvent && isCalculatingPrice)}
                  className={`mt-5 w-full rounded-2xl px-6 py-3 text-white ${
                    isFull || hasReservedEvent ? 'cursor-not-allowed bg-slate-300' : 'bg-[#0d9488] hover:bg-[#0f766e]'
                  }`}
                >
                  {hasReservedEvent
                    ? 'Already Registered'
                    : isFreeEvent
                      ? 'Confirm Free Booking'
                      : isCalculatingPrice
                        ? 'Calculating...'
                        : 'Continue To Payment'}
                </Button>

                {hasReservedEvent && (
                  <p className="mt-3 text-center text-sm font-semibold text-red-500">
                    You are already registered for this event.
                  </p>
                )}

                {!isFreeEvent && (
                  <p className="mt-3 text-center text-xs text-slate-500">
                    payment will be done through razorpay
                  </p>
                )}
              </section>
            </aside>
          </div>
        </section>
      </div>

      {/* Event Payment Modal */}
      <EventPaymentModal
        event={event}
        bookedSeats={selectedSeats}
        seatPrice={effectivePrice}
        payableAmount={totalAmount}
        couponDiscount={couponDiscount}
        couponCode={appliedCoupon?.code || ''}
        selectedPaymentMethod={paymentMethod}
        user={paymentUser}
        onSuccess={handlePaymentSuccess}
        onCancel={handlePaymentCancel}
        onRemoveCoupon={handleRemoveCoupon}
        isOpen={showPaymentModal}
      />
    </div>
  );
};

export default EventBookingConfirmPage;
