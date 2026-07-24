import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import { Button } from '../../features/BookingOverview/ui/button';
import { useGetMyEventsQuery } from '../../store/services/eventApi';
import { useShare } from '../../hooks/useShare';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventDateStatus,
  getEventSchedule,
  getEventSortTime,
} from './eventPageUtils';

const FILTERS = [
  { key: 'active', label: 'Active' },
  { key: 'past', label: 'Past' },
  { key: 'pending', label: 'Pending Approval' },
  { key: 'rejected', label: 'Rejected' },
];

const getEventGroup = (event, type) => {
  // Any event in the past should be in the past group regardless of status
  if (getEventDateStatus(event) === 'past') return 'past';

  const status =
    type === 'joined' ? event.joinedStatus || 'Confirmed' : event.status || 'Pending Approval';
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === 'rejected') return 'rejected';
  if (normalizedStatus === 'pending approval' || normalizedStatus === 'pending') return 'pending';
  return 'active';
};

const isEditableHostedEvent = (event = {}) => {
  const normalizedStatus = String(event.status || '').toLowerCase();
  return (
    ['pending approval', 'pending'].includes(normalizedStatus) &&
    getEventDateStatus(event) !== 'past'
  );
};

const EventSummaryCard = ({ event, type, onView, onEdit }) => {
  const schedule = getEventSchedule(event);
  const { handleShare } = useShare();

  const handleShareClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const dateStr = formatDate(schedule.date);
    const timeStr = formatTimeRange(schedule.startTime, schedule.endTime);
    const priceStr = formatPrice(event);
    
    let extraStr = '';
    // Often rules or offers exist in strings. Let's conditionally add them if available
    if (event.offers) extraStr += `\n🎁 Offers: ${event.offers}`;
    if (event.ticketingRules) extraStr += `\n📋 Rules: Available on link`;

    const shareText = `Hey! Check out this event "${event.title}" 🎟️. Join me here:\n\n📅 Date: ${dateStr}\n⏰ Time: ${timeStr}\n📍 Venue: ${event.venueName || 'TBD'}\n🪑 Seats: ${type === 'joined' ? (event.bookedSeats || 1) + ' booked' : event.remainingSeats + ' left'}\n💰 Ticket Price: ${priceStr}${extraStr}\n\nCheck out the full FAQs, details and get your tickets here:`;

    handleShare({
      title: `Event: ${event.title}`,
      text: shareText,
      url: `${window.location.origin}/booking/events/detail?eventId=${event._id}`
    });
  };

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
            {type === 'hosted' ? 'Hosted Event' : 'Joined Event'}
          </p>
          <h3 className="mt-2 text-xl font-bold text-slate-900">{event.title}</h3>
          <p className="mt-2 text-sm text-slate-500">{event.tagline}</p>
        </div>
        <span className="rounded-full bg-[#f8fffe] px-3 py-1 text-xs font-semibold text-[#0d9488]">
          {type === 'joined'
            ? event.joinedStatus || 'Confirmed'
            : event.status || 'Pending Approval'}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
          <p className="text-sm text-slate-500">Category</p>
          <p className="mt-1 font-semibold text-slate-900">{formatCategoryLabel(event.category)}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Venue</p>
          <p className="mt-1 font-semibold text-slate-900">{event.venueName}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Host name</p>
          <p className="mt-1 font-semibold text-slate-900">
            {event.hostName || (type === 'hosted' ? 'You' : '-')}
          </p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Pricing</p>
          <p className="mt-1 font-semibold text-slate-900">{formatPrice(event)}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">
            {/* {type === 'joined' ? 'Seats booked' : 'Seats left'} */}
            limited seats left
          </p>
          {/* <p className="mt-1 font-semibold text-slate-900">
            {type === 'joined' ? event.bookedSeats || 1 : event.remainingSeats}
          </p> */}

        </div>
      </div>

      {type === 'hosted' && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Admin notes</p>
          <p className="mt-1">{event.adminNotes?.trim() || 'No admin notes yet.'}</p>
          <p className="mt-3 font-semibold">Venue notes</p>
          <p className="mt-1">{event.venueNotes?.trim() || 'No venue notes yet.'}</p>
        </div>
      )}

      {type === 'joined' && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-[#f8fffe] p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Payment status</p>
          <p className="mt-1">
            {event.paymentStatus || 'Free'}
            {Number(event.totalAmount || 0) > 0
              ? ` (${formatPrice({ pricingType: 'Paid', price: event.totalAmount })})`
              : ''}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => onView?.(event)}
            className="rounded-2xl bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
          >
            View Event
          </Button>

          {type === 'hosted' && isEditableHostedEvent(event) && (
            <Button
              type="button"
              onClick={() => onEdit?.(event)}
              className="rounded-2xl border border-[#0d9488] bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
            >
              Edit Event
            </Button>
          )}
        </div>
        <button
          type="button"
          onClick={handleShareClick}
          className="flex items-center justify-center p-2 rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
          title="Share Event"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
            <polyline points="16 6 12 2 8 6"></polyline>
            <line x1="12" y1="2" x2="12" y2="15"></line>
          </svg>
        </button>
      </div>
    </article>
  );
};

const MyEventsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('hosted');
  const [hostedFilter, setHostedFilter] = useState('active');
  const [joinedFilter, setJoinedFilter] = useState('active');

  const { data, isLoading, isError } = useGetMyEventsQuery();

  // transformResponse in eventApi returns { hosted: [], joined: [] }
  const hostedEvents = useMemo(() => data?.hosted || [], [data]);
  const joinedEvents = useMemo(() => data?.joined || [], [data]);

  useEffect(() => {
    const nextTab = location.state?.activeTab;
    const nextHostedFilter = location.state?.hostedFilter;
    const nextJoinedFilter = location.state?.joinedFilter;

    if (nextTab === 'hosted' || nextTab === 'joined') {
      setActiveTab(nextTab);
    }

    if (typeof nextHostedFilter === 'string') {
      setHostedFilter(nextHostedFilter);
    }

    if (typeof nextJoinedFilter === 'string') {
      setJoinedFilter(nextJoinedFilter);
    }
  }, [location.state]);

  const currentEvents = activeTab === 'hosted' ? hostedEvents : joinedEvents;
  const currentFilter = activeTab === 'hosted' ? hostedFilter : joinedFilter;

  const filteredEvents = useMemo(
    () =>
      currentEvents
        .filter((event) => getEventGroup(event, activeTab) === currentFilter)
        .sort((left, right) => {
          const leftDate = getEventSortTime(left);
          const rightDate = getEventSortTime(right);
          return currentFilter === 'past' ||
            currentFilter === 'rejected' ||
            currentFilter === 'pending'
            ? rightDate - leftDate
            : leftDate - rightDate;
        }),
    [activeTab, currentEvents, currentFilter],
  );

  const currentCounts = useMemo(() => {
    const source = activeTab === 'hosted' ? hostedEvents : joinedEvents;
    return FILTERS.reduce((accumulator, filter) => {
      accumulator[filter.key] = source.filter(
        (event) => getEventGroup(event, activeTab) === filter.key,
      ).length;
      return accumulator;
    }, {});
  }, [activeTab, hostedEvents, joinedEvents]);

  return (
    <div>
      <DashboardHeader title="My Events" />
      <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-2 py-4">
        <div className="mx-auto max-w-7xl px-1">
          <section className="mb-6 overflow-hidden rounded-lg shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
            <div className="flex flex-col mt-3 md:mt-0 gap-4 bg-[#0d9488] px-6 py-8 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                  WorkLeisure Events
                </p>
                <h1 className="mt-2 md:text-3xl text-xl font-bold">My Events</h1>
                <p className="mt-2 max-w-2xl text-sm text-white/85">
                  Track the events you host, the events you join, and the approval state that
                  controls visibility.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={() => navigate('/events')}
                  className="rounded-2xl border border-white bg-transparent px-5 py-3 font-semibold text-white hover:bg-white/10"
                >
                  View All Events
                </Button>
                <Button
                  type="white"
                  onClick={() => navigate('/booking/events/create')}
                  className="rounded-2xl !bg-white px-5 py-3 font-semibold !text-[#0d9488] hover:bg-slate-100"
                >
                  + Create Event
                </Button>
              </div>
            </div>
          </section>

          <div className="mb-4 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={() => {
                setActiveTab('hosted');
                setHostedFilter('active');
              }}
              variant={activeTab === 'hosted' ? 'teal' : 'tealOutline'}
              className="rounded-2xl px-5 py-2"
            >
              Hosted By Me
            </Button>
            <Button
              type="button"
              onClick={() => {
                setActiveTab('joined');
                setJoinedFilter('active');
              }}
              variant={activeTab === 'joined' ? 'teal' : 'tealOutline'}
              className="rounded-2xl px-5 py-2"
            >
              Joined By Me
            </Button>
          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            {FILTERS.map((filter) => (
              <Button
                key={filter.key}
                type="button"
                onClick={() =>
                  activeTab === 'hosted' ? setHostedFilter(filter.key) : setJoinedFilter(filter.key)
                }
                variant={currentFilter === filter.key ? 'teal' : 'tealOutline'}
                className="rounded-2xl px-5 py-2"
              >
                {filter.label} ({currentCounts[filter.key] || 0})
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-slate-900">Loading events...</h2>
            </div>
          ) : isError ? (
            <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-slate-900">Failed to load events</h2>
              <p className="mt-2 text-sm text-slate-500">Please try again.</p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredEvents.map((event) => (
                <EventSummaryCard
                  key={event._id}
                  event={event}
                  type={activeTab}
                  onView={(selectedEvent) =>
                    navigate(`/booking/events/detail?eventId=${selectedEvent._id}`, {
                      state: {
                        eventType: activeTab,
                        eventId: selectedEvent._id,
                        activeTab,
                        hostedFilter,
                        joinedFilter,
                      },
                    })
                  }
                  onEdit={(selectedEvent) =>
                    navigate(`/booking/events/create?eventId=${selectedEvent._id}`, {
                      state: {
                        editEvent: selectedEvent,
                        isEditMode: true,
                        eventId: selectedEvent._id,
                      },
                    })
                  }
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-slate-900">No events in this section</h2>
              <p className="mt-2 text-sm text-slate-500">
                There are no {currentFilter} events for the current tab right now.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyEventsPage;
