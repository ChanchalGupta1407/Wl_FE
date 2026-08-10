import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import {
  formatCurrency,
  formatDate,
  formatTimeRange,
  getCouponDiscountAmount,
  getCouponExpiryDateTime,
  getEventSchedule,
  isCouponRedeemable,
} from './eventPageUtils';
import {
  useCalculateEventPriceMutation,
  useGetEventByIdQuery,
  useRegisterForEventMutation,
} from '../../store/services/eventApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';
import EventPaymentModal from '../../components/EventPaymentModal';
import PromoCodeInput from '../../components/common/promo/PromoCodeInput';
import VoucherCard from '../../components/common/promo/VoucherCard';
import TierPerksList from './components/TierPerksList';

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

  const event = useMemo(
    () => eventResponse?.data || (eventResponse?._id ? eventResponse : null),
    [eventResponse],
  );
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
  const [ticketCategory, setTicketCategory] = useState('');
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

  useEffect(() => {
    if (event?.ticketTiers?.length > 0 && !ticketCategory) {
      setTicketCategory(event.ticketTiers[0].categoryName);
    }
  }, [event, ticketCategory]);

  const activeTier = event?.ticketTiers?.find((t) => t.categoryName === ticketCategory) || null;
  // Sent alongside the name so the server resolves by stable identity; the name remains the
  // fallback for events whose tiers predate ids.
  const ticketTierId = activeTier?._id || null;
  const isFreeEvent = (event?.pricingType || 'Free') === 'Free';
  const isFull = Number(event?.remainingSeats || 0) <= 0;
  const appliedCouponCode = appliedCoupon?.code || '';

  const groupingOffers =
    event?.visibility === 'invite_only'
      ? []
      : [...((activeTier ? activeTier.groupingOffers : event?.groupingOffers) || [])].sort(
          (a, b) => Number(a.people) - Number(b.people),
        );

  const bestOffer = groupingOffers
    .filter((offer) => selectedSeats >= Number(offer.people || 0))
    .sort((a, b) => Number(b.people || 0) - Number(a.people || 0))[0];

  const basePrice = activeTier ? Number(activeTier.price || 0) : Number(event?.price || 0);
  const localSeatPrice = isFreeEvent ? 0 : bestOffer ? Number(bestOffer.price || 0) : basePrice;
  const localSubtotal = selectedSeats * localSeatPrice;
  // `appliedCoupon` can be either the event's own camelCase coupon or the raw PromoCode document
  // returned by the price endpoint — getCouponDiscountAmount reads both shapes.
  const localCouponDiscount = isFreeEvent
    ? 0
    : getCouponDiscountAmount(appliedCoupon, localSubtotal);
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
          ticketCategory,
          ticketTierId,
        }).unwrap();
        if (!isCancelled) {
          setServerPricing(response?.success ? response.data || response : null);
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
    ticketCategory,
    ticketTierId,
  ]);

  const effectivePrice = Number(serverPricing?.seatPrice ?? localSeatPrice);
  const subtotal = Number(serverPricing?.subtotal ?? localSubtotal);
  const couponDiscount = Number(serverPricing?.couponDiscount ?? localCouponDiscount);
  const totalAmount = Number(
    serverPricing?.amount ?? serverPricing?.finalAmount ?? localFinalAmount,
  );
  const appliedGroupOfferPeople = Number(
    serverPricing?.groupOfferPeople ?? (bestOffer?.people || 0),
  );
  const hasAppliedGroupOffer = !isFreeEvent && appliedGroupOfferPeople > 0;

  const visibleCoupons = useMemo(
    () => (event?.coupons || []).filter((coupon) => isCouponRedeemable(coupon)),
    [event?.coupons],
  );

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
        ticketCategory,
        ticketTierId,
      }).unwrap();

      const pricing = response?.success ? response.data || response : null;
      if (pricing) {
        setServerPricing(pricing);
        // Hidden coupons are deliberately allowed here — they are redeemable by code even though
        // they are never listed.
        const matchedCoupon = (event.coupons || []).find((item) => {
          const itemCode = String(item?.code || '')
            .trim()
            .toUpperCase();
          return itemCode === normalizedCode && isCouponRedeemable({ ...item, isHidden: false });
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
        ticketCategory,
        ticketTierId,
      }).unwrap();

      setServerPricing(response?.success ? response.data || response : null);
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
        ticketCategory,
        ticketTierId,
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
            <p className="mt-2 max-w-2xl text-sm text-white">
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
                    <div className="mt-4">
                      <PromoCodeInput
                        value={couponCode}
                        onChange={(val) => setCouponCode(val)}
                        onApply={handleApplyCoupon}
                        onRemove={handleRemoveCoupon}
                        appliedPromo={appliedCoupon}
                        isLoading={isCalculatingPrice}
                        disabled={hasReservedEvent}
                        placeholder="Enter coupon code"
                      />
                    </div>

                    {visibleCoupons.length > 0 && (
                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                          Available coupons
                        </p>
                        <div className="grid gap-3">
                          {visibleCoupons.map((coupon) => {
                            // visibleCoupons is already filtered to redeemable coupons.
                            const isUsable = !appliedCoupon;

                            const mappedPromo = {
                              _id: coupon._id || coupon.id || coupon.code,
                              code: coupon.code,
                              discount_type:
                                coupon.discountType === 'Percentage'
                                  ? 'percentage'
                                  : 'fixed_amount',
                              discount_value: coupon.discountValue,
                              valid_until: getCouponExpiryDateTime(coupon),
                              is_active: coupon.isActive,
                            };

                            return (
                              <div
                                key={coupon.id || coupon.code}
                                className={!isUsable ? 'opacity-50 pointer-events-none' : ''}
                              >
                                <VoucherCard
                                  promo={mappedPromo}
                                  compact={true}
                                  showActions={true}
                                  onClaim={(p) => {
                                    if (isUsable) {
                                      setCouponCode(p.code);
                                      // optionally we could also trigger apply automatically
                                    }
                                  }}
                                />
                              </div>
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
                    {isFull ? 'Sold Out' : `limited seats left`}
                  </span>
                </div>

                {event?.ticketTiers?.length > 0 && (
                  <div className="mt-5 rounded-2xl bg-white p-4">
                    {/* A radio group needs a grouping element and a name, or each option is
                        announced in isolation with no idea what is being chosen. */}
                    <fieldset className="border-0 p-0">
                      <legend className="mb-3 text-sm text-slate-500">Ticket Category</legend>
                      <div className="flex flex-col gap-2">
                        {event.ticketTiers.map((tier) => {
                          // Ascending by threshold, so a tier with several group sizes (e.g.
                          // 4+, 8+, 15+) lists every one of them — showing only the cheapest
                          // hid every other group size a host had configured.
                          const tierOffers = (
                            Array.isArray(tier.groupingOffers) ? tier.groupingOffers : []
                          )
                            .slice()
                            .sort((a, b) => Number(a.people || 0) - Number(b.people || 0));

                          return (
                            <label
                              // Keyed on _id where available: two tiers can share a display name,
                              // which would collide as a React key.
                              key={tier._id || tier.categoryName}
                              className={`flex flex-col gap-1 rounded-xl border p-3 transition focus-within:ring-2 focus-within:ring-[#0d9488] focus-within:ring-offset-2 ${
                                hasReservedEvent
                                  ? 'cursor-not-allowed opacity-60'
                                  : 'cursor-pointer hover:border-[#0d9488]/30'
                              } ${
                                ticketCategory === tier.categoryName
                                  ? 'border-[#0d9488] bg-teal-50/50'
                                  : 'border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <input
                                    type="radio"
                                    name="ticketCategory"
                                    value={tier.categoryName}
                                    checked={ticketCategory === tier.categoryName}
                                    onChange={() => setTicketCategory(tier.categoryName)}
                                    disabled={hasReservedEvent}
                                    className="h-4 w-4 accent-[#0d9488]"
                                  />
                                  <span className="font-medium text-slate-800">
                                    {tier.categoryName}
                                  </span>
                                </div>
                                <span className="text-sm font-semibold text-slate-900">
                                  {formatCurrency(tier.price)}
                                </span>
                              </div>
                              {(tier.description || tier.perks?.length > 0) && (
                                <div className="pl-7">
                                  <TierPerksList
                                    description={tier.description}
                                    perks={tier.perks}
                                  />
                                </div>
                              )}
                              {/* Without this, the only way to discover a category has group
                                  pricing was to have already picked enough seats and watch the
                                  summary total drop — a savings claim buyers should see before
                                  they choose seats, not after. Lists every threshold the host
                                  configured, not just the cheapest. */}
                              {tierOffers.length > 0 && (
                                <ul className="pl-7 space-y-0.5">
                                  {tierOffers.map((offer, offerIndex) => (
                                    <li
                                      key={`${tier._id || tier.categoryName}-offer-${offerIndex}`}
                                      className="text-xs font-medium text-[#0d9488]"
                                    >
                                      {offer.people}+ people: {formatCurrency(offer.price)}/seat
                                      (save{' '}
                                      {formatCurrency(
                                        Math.max(
                                          Number(tier.price || 0) - Number(offer.price || 0),
                                          0,
                                        ),
                                      )}
                                      /seat)
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                )}

                <div className="mt-4 rounded-2xl bg-white p-4">
                  <p className="text-sm text-slate-500">Seats</p>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedSeats((prev) => Math.max(prev - 1, 1))}
                      disabled={selectedSeats === 1 || hasReservedEvent}
                      aria-label="Decrease seats"
                      className="h-11 w-11 rounded-xl border border-slate-300 text-lg font-bold disabled:opacity-50"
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
                      disabled={
                        selectedSeats >= Number(event.remainingSeats || 0) ||
                        isFull ||
                        event?.visibility === 'invite_only' ||
                        hasReservedEvent
                      }
                      aria-label="Increase seats"
                      className="h-11 w-11 rounded-xl border border-slate-300 text-lg font-bold disabled:opacity-50"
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
                    isFull || hasReservedEvent
                      ? 'cursor-not-allowed bg-slate-300'
                      : 'bg-[#0d9488] hover:bg-[#0f766e]'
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
        couponCode={appliedCouponCode}
        selectedPaymentMethod={paymentMethod}
        user={paymentUser}
        ticketCategory={ticketCategory}
        ticketTierId={ticketTierId}
        onSuccess={handlePaymentSuccess}
        onCancel={handlePaymentCancel}
        onRemoveCoupon={handleRemoveCoupon}
        isOpen={showPaymentModal}
      />
    </div>
  );
};

export default EventBookingConfirmPage;
