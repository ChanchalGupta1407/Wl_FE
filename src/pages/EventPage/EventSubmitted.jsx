import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useGetEventByIdQuery, eventApi } from '../../store/services/eventApi';
import { getSocket } from '../../utils/socketService';
import { Button } from '../../features/BookingOverview/ui/button';
import {
  formatCategoryLabel,
  formatCurrency,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventSchedule,
  parseParticipantFaq,
} from './eventPageUtils';
import TierPerksList from './components/TierPerksList';

const INITIAL_FAQ_VISIBLE_COUNT = 4;

const EventSubmitted = ({ role = 'professional' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId');

  const dispatch = useDispatch();

  const { data: fetchedEventResponse, isLoading } = useGetEventByIdQuery(eventId, {
    skip: !eventId,
  });
  const fetchedEvent = fetchedEventResponse?.data || fetchedEventResponse;
  const eventData = fetchedEvent || location.state?.eventData;
  const schedule = getEventSchedule(eventData || {});
  const participantFaq = useMemo(
    () => parseParticipantFaq(eventData?.questionnaire),
    [eventData?.questionnaire],
  );
  const [visibleFaqCount, setVisibleFaqCount] = useState(INITIAL_FAQ_VISIBLE_COUNT);
  const eventImages = Array.isArray(eventData?.images)
    ? eventData.images.filter(Boolean)
    : eventData?.image
      ? [eventData.image]
      : [];

  useEffect(() => {
    setVisibleFaqCount(INITIAL_FAQ_VISIBLE_COUNT);
  }, [eventData?.questionnaire]);

  // Listen to WebSocket for real-time status updates via MongoDB Change Streams
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !eventId) return;

    const onEventUpdate = (payload) => {
      if (payload?.event?._id === eventId) {
        dispatch(
          eventApi.util.updateQueryData('getEventById', eventId, (draft) => {
            const draftData = draft.data || draft;
            if (draftData) {
              Object.assign(draftData, payload.event);
            }
          }),
        );
      }
    };

    socket.on('event_update', onEventUpdate);
    return () => {
      socket.off('event_update', onEventUpdate);
    };
  }, [eventId, dispatch]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#0d9488] border-t-transparent"></div>
      </div>
    );
  }

  const rolePaths = {
    create:
      role === 'entity_manager'
        ? '/entity-manager/events/create'
        : role === 'admin'
          ? '/admin/events/edit'
          : '/booking/events/create',
    myEvents:
      role === 'entity_manager'
        ? '/entity-manager/entity-events'
        : role === 'admin'
          ? '/admin/all-events'
          : '/booking/my-events',
  };
  const backState =
    role === 'admin'
      ? undefined
      : {
          hostedEvent: eventData,
          activeTab: 'hosted',
          hostedFilter: 'pending',
        };

  const status = eventData?.status || 'Pending Approval';
  const config = {
    'Pending Approval': {
      label: 'Event Submitted',
      title: 'Your event is now pending approval',
      desc: 'Once approved, it will appear on the venue page and the public events list.',
      color: 'text-[#0d9488]',
      next: 'Once approved, the event will appear in the venue upcoming-events section and public events listing.',
      icon: <path d="M20 6 9 17l-5-5" />,
      headerBg: 'bg-[#0d9488]',
    },
    Approved: {
      label: 'Event Approved',
      title: 'Your event is live!',
      desc: 'Your event has been approved and is now visible to the public.',
      color: 'text-green-600',
      next: 'You can now share your event link and track registrations.',
      icon: <path d="M20 6 9 17l-5-5" />,
      headerBg: 'bg-green-600',
    },
    Rejected: {
      label: 'Event Rejected',
      title: 'Your event was not approved',
      desc: 'Please review the guidelines or contact support for more details.',
      color: 'text-red-600',
      next: 'Review our event guidelines and create a new event, or contact support for clarification.',
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"
        />
      ),
      headerBg: 'bg-red-600',
    },
    Cancelled: {
      label: 'Event Cancelled',
      title: 'Your event has been cancelled',
      desc: 'This event will no longer be visible to the public.',
      color: 'text-gray-600',
      next: 'You can create a new event if needed.',
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"
        />
      ),
      headerBg: 'bg-gray-600',
    },
  };
  const currentConfig = config[status] || config['Pending Approval'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      <div className="mx-auto max-w-6xl px-1">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() =>
              navigate(rolePaths.myEvents, {
                replace: true,
                ...(backState ? { state: backState } : {}),
              })
            }
            className="rounded-2xl border border-[#0d9488]/20 bg-[#0d9488] px-5 py-1.5 text-[#fff] shadow-sm"
          >
            Back
          </Button>
        </div>

        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm">
          <div
            className={`${currentConfig.headerBg} px-6 py-8 text-center text-white transition-colors duration-500`}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {currentConfig.icon}
              </svg>
            </div>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
              {currentConfig.label}
            </p>
            <h1 className="mt-2 md:text-3xl text-xl font-bold">{currentConfig.title}</h1>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-white">{currentConfig.desc}</p>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_0.85fr]">
            <section className="rounded-[28px] border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900">Submission Summary</h2>
              {eventImages.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {eventImages.map((imageUrl, index) => (
                    <div
                      key={`${eventData?._id || 'event'}-submitted-image-${index + 1}`}
                      className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                        <img
                          src={imageUrl}
                          alt={`${eventData?.title || 'Event'} ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-slate-500">Event title</p>
                  <p className="mt-1 font-semibold text-slate-900">{eventData?.title || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Tagline</p>
                  <p className="mt-1 font-semibold text-slate-900">{eventData?.tagline || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Category</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {formatCategoryLabel(eventData?.category)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pricing</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {formatPrice(eventData || {})}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Host name</p>
                  <p className="mt-1 font-semibold text-slate-900">{eventData?.hostName || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Venue</p>
                  <p className="mt-1 font-semibold text-slate-900">{eventData?.venueName || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Address</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {eventData?.location?.fullAddress || eventData?.venueAddress || '-'}
                  </p>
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
                  <p className="text-sm text-slate-500">Capacity</p>
                  <p className="mt-1 font-semibold text-slate-900">{eventData?.capacity || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Remaining seats</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {eventData?.remainingSeats ?? '-'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-sm text-slate-500">Description</p>
                  <p className="mt-1 whitespace-pre-line text-slate-700">
                    {eventData?.description || '-'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-sm text-slate-500">Rules</p>
                  <p className="mt-1 whitespace-pre-line text-slate-700">
                    {eventData?.rules || '-'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-sm text-slate-500">Participant FAQ</p>
                  {participantFaq.length ? (
                    <>
                      <div className="mt-3 grid gap-4 md:grid-cols-2">
                        {participantFaq.slice(0, visibleFaqCount).map((item, index) => (
                          <div
                            key={`${eventData?._id || 'submitted-faq'}-${index + 1}`}
                            className="h-full rounded-2xl border border-slate-200 bg-[#f8fffe] p-4"
                          >
                            <p className="text-sm font-semibold text-slate-900">Question</p>
                            <p className="mt-1 text-sm leading-7 text-slate-700">
                              {index + 1}. {item.question}
                            </p>
                            <p className="mt-4 text-sm font-semibold text-slate-900">Answer</p>
                            <p className="mt-1 whitespace-pre-line text-sm leading-7 text-slate-600">
                              {item.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                      {participantFaq.length > INITIAL_FAQ_VISIBLE_COUNT && (
                        <div className="mt-4 flex justify-center">
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleFaqCount((prev) =>
                                prev >= participantFaq.length
                                  ? INITIAL_FAQ_VISIBLE_COUNT
                                  : participantFaq.length,
                              )
                            }
                            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                          >
                            {visibleFaqCount >= participantFaq.length ? 'Show less' : 'Load more'}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mt-1 whitespace-pre-line text-slate-700">
                      {eventData?.questionnaire || '-'}
                    </p>
                  )}
                </div>
                {eventData?.pricingType === 'Paid' && (
                  <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-[#f8fffe] p-4">
                    <p className="text-sm font-semibold text-slate-900">Ticketing details</p>
                    <p className="mt-2 text-sm text-slate-700">
                      Base price: {formatCurrency(eventData?.price)}
                    </p>
                    <p className="mt-3 text-sm font-medium text-slate-500">
                      {eventData?.ticketTiers?.length > 0 ? 'Ticket categories' : 'Grouping offers'}
                    </p>
                    {/* `ticketTiers` is the source of truth once the tier editor is used —
                        `groupingOffers` is always [] at that point, so it must be checked first. */}
                    {eventData?.ticketTiers?.length > 0 ? (
                      <div className="mt-2 grid gap-2">
                        {eventData.ticketTiers.map((tier) => {
                          const tierOffers = (
                            Array.isArray(tier.groupingOffers) ? tier.groupingOffers : []
                          )
                            .slice()
                            .sort((a, b) => Number(a.people || 0) - Number(b.people || 0));

                          return (
                            <div
                              key={tier._id || tier.categoryName}
                              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-900">
                                  {tier.categoryName}
                                </span>
                                <span className="font-semibold">{formatCurrency(tier.price)}</span>
                              </div>
                              {(tier.description || tier.perks?.length > 0) && (
                                <div className="mt-2">
                                  <TierPerksList
                                    description={tier.description}
                                    perks={tier.perks}
                                  />
                                </div>
                              )}
                              {tierOffers.length > 0 && (
                                <ul className="mt-2 space-y-0.5">
                                  {tierOffers.map((offer, offerIndex) => (
                                    <li
                                      key={`${tier._id || tier.categoryName}-offer-${offerIndex}`}
                                      className="text-xs font-medium text-[#0d9488]"
                                    >
                                      {offer.people}+ people: {formatCurrency(offer.price)}/seat
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : eventData?.groupingOffers?.length ? (
                      <div className="mt-2 grid gap-2">
                        {eventData.groupingOffers.map((offer) => (
                          <div
                            key={offer.id || `${offer.people}-${offer.price}`}
                            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                          >
                            {offer.people} seats at {formatCurrency(offer.price)} per person
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-slate-700">No grouping offers added.</p>
                    )}

                    <p className="mt-4 text-sm font-medium text-slate-500">Coupons</p>
                    {eventData?.coupons?.length ? (
                      <div className="mt-2 grid gap-2">
                        {eventData.coupons.map((coupon) => (
                          <div
                            key={coupon.id || coupon.code}
                            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                          >
                            <div className="flex flex-col gap-1">
                              <p>
                                <span className="font-semibold text-slate-900">{coupon.code}</span>{' '}
                                {coupon.discountType === 'Percentage'
                                  ? `(${coupon.discountValue}% off)`
                                  : `(${formatCurrency(coupon.discountValue)} off)`}
                              </p>
                              {(() => {
                                let dtString = coupon.valid_until || coupon.expiryDateTime;
                                if (!dtString && coupon.expiryDate) {
                                  if (coupon.expiryDate.includes('T')) dtString = coupon.expiryDate;
                                  else
                                    dtString = `${coupon.expiryDate}T${coupon.expiryTime || '23:59'}:00`;
                                }
                                return dtString ? (
                                  <p className="text-xs text-slate-500 font-medium">
                                    Valid until {formatDate(dtString)}
                                  </p>
                                ) : (
                                  <p className="text-xs text-slate-500 font-medium">No expiry</p>
                                );
                              })()}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-slate-700">No coupons added.</p>
                    )}
                  </div>
                )}
              </div>
            </section>

            <aside className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-[#f8fffe] p-6">
                <h2 className="text-xl font-bold text-slate-900">Workflow Status</h2>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="rounded-2xl bg-white p-4">
                    <p className="font-semibold text-slate-900">Current status</p>
                    <p className={`mt-1 font-medium ${currentConfig.color}`}>{status}</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4">
                    <p className="font-semibold text-slate-900">Notifications</p>
                    <p className="mt-1">Venue owner notified</p>
                    <p className="mt-1">WorkLeisure admin notified</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4">
                    <p className="font-semibold text-slate-900">Next step</p>
                    <p className="mt-1">{currentConfig.next}</p>
                  </div>
                </div>
              </section>

              <div className="flex flex-col gap-3">
                <Button
                  type="button"
                  onClick={() =>
                    navigate(rolePaths.myEvents, {
                      ...(backState ? { state: backState } : {}),
                    })
                  }
                  className="rounded-2xl bg-[#0d9488] px-6 py-3 text-white hover:bg-[#0f766e]"
                >
                  Go To My Events
                </Button>
                <Button
                  type="button"
                  onClick={() => navigate(rolePaths.create)}
                  variant="tealOutline"
                  size="touch"
                  className="rounded-2xl"
                >
                  Create Another Event
                </Button>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EventSubmitted;
