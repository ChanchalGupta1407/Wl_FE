import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import Icon from '../../components/Icon/Icon';
import EventAuthModal from './EventAuthModal';
import { getEventById, getStoredEvents, initializeEventStore } from './eventStore';
import {
  formatCategoryLabel,
  formatCurrency,
  formatDate,
  formatTimeRange,
  getEventDateStatus,
  getEventSchedule,
} from './eventPageUtils';
import { useGetAdminEventByIdQuery, useGetEventByIdQuery } from '../../store/services/eventApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';

const statusClasses = {
  Approved: 'bg-emerald-100 text-emerald-700',
  Confirmed: 'bg-emerald-100 text-emerald-700',
  'Pending Approval': 'bg-amber-100 text-amber-700',
  Rejected: 'bg-red-100 text-red-700',
};

const isEditableHostedEvent = (event = {}) => {
  const normalizedStatus = String(event.status || '').toLowerCase();
  return (
    ['pending approval', 'pending'].includes(normalizedStatus) &&
    getEventDateStatus(event) !== 'past'
  );
};

const EventDetailPage = ({ role = 'professional' }) => {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state?.auth?.user);
  const isAuthenticated = useSelector((state) => state?.auth?.isAuthenticated);
  const currentUserRole = String(currentUser?.role || '').toLowerCase().trim();
  const eventType = location.state?.eventType || 'public';
  const selectedEvent = location.state?.selectedEvent;
  const isAdminView = role === 'admin' || Boolean(location.state?.isAdminView);
  const queryEventId = searchParams.get('eventId') || searchParams.get('id');
  const resolvedEventId = eventId || queryEventId || selectedEvent?._id;

  const { data: fetchedEventResponse, isLoading: isFetchedEventLoading } = useGetEventByIdQuery(
    resolvedEventId,
    {
      skip: !resolvedEventId || isAdminView,
    },
  );

  const { data: fetchedAdminEventResponse, isLoading: isFetchedAdminEventLoading } =
    useGetAdminEventByIdQuery(resolvedEventId, {
      skip: !resolvedEventId || !isAdminView,
    });

  const { data: professionalProfileResponse } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated || currentUserRole !== 'professional',
  });

  useEffect(() => {
    initializeEventStore();
  }, []);

  const rolePaths = {
    create:
      role === 'admin'
        ? '/admin/events/edit'
        : role === 'entity_manager'
          ? '/entity-manager/events/create'
          : '/booking/events/create',
    booking: '/events/confirm-booking',
  };
  const [authModal, setAuthModal] = useState({ open: false, action: '', selectedEvent: null });

  const event = useMemo(() => {
    // Always prefer API response if available (has proper hostName population)
    if (fetchedAdminEventResponse?.data) return fetchedAdminEventResponse.data;
    if (fetchedEventResponse?.data) return fetchedEventResponse.data;
    // Fallback to state data if API fails or for pending events
    if (selectedEvent?._id) return selectedEvent;
    // Fallback to local store
    if (eventId) return getEventById(eventId);
    return getStoredEvents()[0] || null;
  }, [eventId, selectedEvent, fetchedEventResponse, fetchedAdminEventResponse]);
  const schedule = useMemo(() => getEventSchedule(event || {}), [event]);

  const eventImages = useMemo(() => {
    if (!event) return [];
    if (Array.isArray(event.images) && event.images.length > 0) return event.images.filter(Boolean);
    return event.image ? [event.image] : [];
  }, [event]);
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    setSelectedImage(eventImages[0] || '');
  }, [eventImages]);

  if (!event && (isFetchedEventLoading || isFetchedAdminEventLoading)) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Loading event...</h1>
          <p className="mt-2 text-sm text-slate-500">Please wait.</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Event not found</h1>
          <p className="mt-2 text-sm text-slate-500">
            This event could not be loaded from the local frontend store.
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

  const userId = currentUser?.id || currentUser?._id;
  const attendeeRecord = (event.attendees || []).find(
    (attendee) => String(attendee.userId) === String(userId),
  );
  const hasReservedEvent = Boolean(attendeeRecord);
  const isHostedView = eventType === 'hosted';
  const isJoinedView = eventType === 'joined' || attendeeRecord?.joinedStatus === 'Confirmed';
  const shouldShowRegistrationCta = !isAdminView && !isHostedView;
  const isPastEvent = getEventDateStatus(event) === 'past';
  const isFull = Number(event.remainingSeats || 0) <= 0;
  const eventStatus = isJoinedView
    ? attendeeRecord?.joinedStatus || 'Confirmed'
    : event.status || 'Approved';
  const canEditEvent = isEditableHostedEvent(event) && (isAdminView || isHostedView);
  const professionalProfile = professionalProfileResponse?.data?.user;
  const isProfessionalProfileComplete =
    currentUserRole !== 'professional'
      ? true
      : Boolean(
          professionalProfile?.name &&
            professionalProfile?.email &&
            professionalProfile?.contact_no &&
            (professionalProfile?.address?.city || professionalProfile?.address?.street),
        );
  const primaryCtaLabel = hasReservedEvent
    ? 'Reserved'
    : isAuthenticated && currentUserRole === 'professional' && isProfessionalProfileComplete
      ? 'Join Now'
      : 'Register / Book';

  const handleRegister = () => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, action: 'join', selectedEvent: event });
      return;
    }

    if (currentUserRole === 'professional' && !isProfessionalProfileComplete) {
      navigate('/booking/profile', {
        state: { from: `/events/${event._id}` },
      });
      return;
    }

    navigate(rolePaths.booking, {
      state: {
        selectedEvent: event,
      },
    });
  };

  const handleAuthVerified = (authResponse) => {
    const isProfileComplete =
      authResponse?.data?.user?.profileComplete ?? authResponse?.user?.profileComplete;

    if (isProfileComplete === false) {
      navigate('/booking/profile', {
        state: { from: `/events/${event._id}` },
      });
      return;
    }

    navigate(rolePaths.booking, {
      state: {
        selectedEvent: event,
      },
    });
  };

  const handleEdit = () => {
    navigate(rolePaths.create, {
      state: {
        editEvent: event,
        isEditMode: true,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      <div className="mx-auto max-w-7xl px-1">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-2xl border border-[#0d9488]/20 bg-white px-5 py-2 text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
          >
            ← Back
          </Button>
        </div>

        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
          <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="relative min-h-[320px] overflow-hidden">
              <img
                src={selectedImage || event.image}
                alt={event.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <div className="mb-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
                    {formatCategoryLabel(event.category)}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusClasses[eventStatus] || 'bg-white/90 text-slate-900'
                    }`}
                  >
                    {eventStatus}
                  </span>
                </div>
                <h1 className="max-w-3xl text-3xl font-bold md:text-4xl">{event.title}</h1>
                <p className="mt-3 max-w-2xl text-sm text-white/85 md:text-base">{event.tagline}</p>
              </div>
              {eventImages.length > 1 && (
                <div className="absolute inset-x-0 top-0 flex gap-2 overflow-x-auto p-4">
                  {eventImages.map((imageUrl, index) => (
                    <button
                      key={`${event._id}-image-${index + 1}`}
                      type="button"
                      onClick={() => setSelectedImage(imageUrl)}
                      className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                        selectedImage === imageUrl
                          ? 'border-white shadow-lg'
                          : 'border-white/30 opacity-85'
                      }`}
                    >
                      <img
                        src={imageUrl}
                        alt={`${event.title} ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <aside className="bg-[#f8fffe] p-6">
              <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Seats</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {event.remainingSeats}/{event.capacity}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Price</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {event.pricingType === 'Free' ? 'Free' : formatCurrency(event.price)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <div className="flex items-center gap-3">
                    <Icon name="CalenderIcon" className="h-7 w-7 text-[#0d9488]" />
                    <span>{formatDate(schedule.date)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Icon name="Clock" className="h-7 w-7 text-[#0d9488]" />
                    <span>{formatTimeRange(schedule.startTime, schedule.endTime)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Icon name="MapPin" className="h-8 w-8 text-[#0d9488]" />
                    <span>{event.venueName}</span>
                  </div>
                </div>

                {isJoinedView && attendeeRecord && (
                  <div className="mt-5 rounded-2xl bg-[#f8fffe] p-4 text-sm text-slate-700">
                    <p className="font-semibold text-slate-900">Your registration</p>
                    <p className="mt-2">Seats: {attendeeRecord.bookedSeats}</p>
                    <p className="mt-1">
                      Payment: {attendeeRecord.paymentStatus || 'Free'}
                      {attendeeRecord.totalAmount > 0
                        ? ` (${formatCurrency(attendeeRecord.totalAmount)})`
                        : ''}
                    </p>
                  </div>
                )}

                {(isHostedView || isAdminView) && (
                  <div className="mt-5 rounded-2xl bg-[#fff8eb] p-4 text-sm text-slate-700">
                    <p className="font-semibold text-slate-900">Review status</p>
                    <p className="mt-2">Current status: {event.status || 'Pending Approval'}</p>
                    <p className="mt-2">Admin notes: {event.adminNotes?.trim() || 'No admin notes yet.'}</p>
                    <p className="mt-2">Venue notes: {event.venueNotes?.trim() || 'No venue notes yet.'}</p>
                  </div>
                )}

                <div className="mt-5 space-y-3">
                  {canEditEvent && (
                    <Button
                      type="button"
                      onClick={handleEdit}
                      className="w-full rounded-2xl border border-[#0d9488] bg-white px-6 py-3 text-[#0d9488] hover:bg-[#f0fdfa]"
                    >
                      Edit Event
                    </Button>
                  )}

                  {shouldShowRegistrationCta && (
                    <Button
                      type="button"
                      onClick={handleRegister}
                      disabled={hasReservedEvent || isFull || isPastEvent}
                      className={`w-full rounded-2xl px-6 py-3 text-white ${
                        hasReservedEvent || isFull || isPastEvent
                          ? 'cursor-not-allowed bg-slate-300'
                          : 'bg-[#0d9488] hover:bg-[#0f766e]'
                      }`}
                    >
                      {isPastEvent ? 'Event Closed' : isFull ? 'Event Full' : primaryCtaLabel}
                    </Button>
                  )}

                  {!isAuthenticated && shouldShowRegistrationCta && !hasReservedEvent && (
                    <p className="text-center text-xs text-slate-500">
                      Sign in is required before registering for an event.
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_1fr]">
            <div className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">About This Event</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {event.description}
                </p>
              </section>

              {eventImages.length > 1 && (
                <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-bold text-slate-900">Event Gallery</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {eventImages.map((imageUrl, index) => (
                      <button
                        key={`${event._id}-gallery-${index + 1}`}
                        type="button"
                        onClick={() => setSelectedImage(imageUrl)}
                        className="overflow-hidden rounded-2xl border border-slate-200"
                      >
                        <img
                          src={imageUrl}
                          alt={`${event.title} gallery ${index + 1}`}
                          className="h-44 w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Event Rules</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {event.rules || 'No rules added yet.'}
                </p>
              </section>

              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Participant FAQ</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {event.questionnaire || 'No participant FAQ added yet.'}
                </p>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Event Information</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Host name</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.hostName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Pricing type</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.pricingType}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Venue</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.venueName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Address</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {event.location?.fullAddress || event.venueAddress || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">City</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {event.location?.city || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Remaining seats</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.remainingSeats}</p>
                  </div>
                </div>
              </section>

              {event.pricingType === 'Paid' && (
                <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-bold text-slate-900">Ticketing And Offers</h2>
                  <div className="mt-5 space-y-4">
                    {event.groupingOffers?.length ? (
                      <div>
                        <p className="text-sm font-medium text-slate-500">Grouping offers</p>
                        <div className="mt-3 grid gap-3">
                          {event.groupingOffers.map((offer) => (
                            <div
                              key={offer.id || `${offer.people}-${offer.price}`}
                              className="rounded-2xl border border-slate-200 bg-[#f8fffe] p-4 text-sm"
                            >
                              <span className="font-semibold text-slate-900">
                                {offer.people} seats
                              </span>
                              <span className="ml-2 text-slate-600">
                                at {formatCurrency(offer.price)} per person
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600">No grouping offers added.</p>
                    )}

                    {event.coupons?.length ? (
                      <div>
                        <p className="text-sm font-medium text-slate-500">Available coupons</p>
                        <div className="mt-3 flex flex-wrap gap-3">
                          {event.coupons.map((coupon) => (
                            <div
                              key={coupon.id || coupon.code}
                              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                            >
                              <p className="font-semibold text-slate-900">{coupon.code}</p>
                              <p className="mt-1 text-slate-600">
                                {coupon.discountType === 'Percentage'
                                  ? `${coupon.discountValue}% off`
                                  : `${formatCurrency(coupon.discountValue)} off`}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600">No coupon codes added.</p>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </section>
      </div>

      <EventAuthModal
        open={authModal.open}
        action={authModal.action}
        eventTitle={authModal.selectedEvent?.title}
        onClose={() => setAuthModal({ open: false, action: '', selectedEvent: null })}
        onVerified={handleAuthVerified}
      />
    </div>
  );
};

export default EventDetailPage;
