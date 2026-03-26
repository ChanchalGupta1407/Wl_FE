import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import DashboardHeader from '../../components/DashboardHeader';
import { Button } from '../../features/BookingOverview/ui/button';
import { getHostedEventsForUser, getJoinedEventsForUser, initializeEventStore } from './eventStore';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventDateStatus,
} from './eventPageUtils';

const FILTERS = [
  { key: 'active', label: 'Active' },
  { key: 'past', label: 'Past' },
  { key: 'pending', label: 'Pending Approval' },
  { key: 'rejected', label: 'Rejected' },
];

const getEventGroup = (event, type) => {
  const status = type === 'joined' ? event.joinedStatus || 'Confirmed' : event.status || 'Pending Approval';
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === 'rejected') return 'rejected';
  if (normalizedStatus === 'pending approval' || normalizedStatus === 'pending') return 'pending';
  return getEventDateStatus(event.date) === 'past' ? 'past' : 'active';
};

const EventSummaryCard = ({ event, type, onView }) => (
  <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
          {type === 'hosted' ? 'Hosted Event' : 'Joined Event'}
        </p>
        <h3 className="mt-2 text-xl font-bold text-slate-900">{event.title}</h3>
        <p className="mt-2 text-sm text-slate-500">{event.tagline}</p>
      </div>
      <span className="rounded-full bg-[#f8fffe] px-3 py-1 text-xs font-semibold text-[#0d9488]">
        {type === 'joined' ? event.joinedStatus || 'Confirmed' : event.status || 'Pending Approval'}
      </span>
    </div>

    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <div>
        <p className="text-sm text-slate-500">Date</p>
        <p className="mt-1 font-semibold text-slate-900">{formatDate(event.date)}</p>
      </div>
      <div>
        <p className="text-sm text-slate-500">Time</p>
        <p className="mt-1 font-semibold text-slate-900">{formatTimeRange(event.startTime, event.endTime)}</p>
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
        <p className="text-sm text-slate-500">Pricing</p>
        <p className="mt-1 font-semibold text-slate-900">{formatPrice(event)}</p>
      </div>
      <div>
        <p className="text-sm text-slate-500">{type === 'joined' ? 'Seats booked' : 'Seats left'}</p>
        <p className="mt-1 font-semibold text-slate-900">
          {type === 'joined' ? event.bookedSeats || 1 : event.remainingSeats}
        </p>
      </div>
    </div>

    {type === 'hosted' && (
      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Admin review notes</p>
        <p className="mt-1">{event.internalNotes?.trim() || 'No internal notes yet.'}</p>
      </div>
    )}

    {type === 'joined' && (
      <div className="mt-5 rounded-2xl border border-slate-200 bg-[#f8fffe] p-4 text-sm text-slate-700">
        <p className="font-semibold text-slate-900">Payment status</p>
        <p className="mt-1">
          {event.paymentStatus || 'Free'}
          {Number(event.totalAmount || 0) > 0 ? ` (${formatPrice({ pricingType: 'Paid', price: event.totalAmount })})` : ''}
        </p>
      </div>
    )}

    <Button
      type="button"
      onClick={() => onView?.(event)}
      className="mt-5 rounded-2xl bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
    >
      View Event
    </Button>
  </article>
);

const MyEventsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state?.auth?.user);

  const [activeTab, setActiveTab] = useState('hosted');
  const [hostedFilter, setHostedFilter] = useState('active');
  const [joinedFilter, setJoinedFilter] = useState('active');

  useEffect(() => {
    initializeEventStore();
  }, []);

  const injectedHostedEvent = location.state?.hostedEvent;
  const injectedJoinedEvent = location.state?.joinedEvent;

  const hostedEvents = useMemo(() => {
    const items = getHostedEventsForUser(currentUser);
    const nextItems = injectedHostedEvent ? [injectedHostedEvent, ...items] : items;
    return nextItems.filter(
      (event, index, array) => index === array.findIndex((item) => item._id === event._id),
    );
  }, [currentUser, injectedHostedEvent]);

  const joinedEvents = useMemo(() => {
    const items = getJoinedEventsForUser(currentUser);
    const nextItems = injectedJoinedEvent ? [injectedJoinedEvent, ...items] : items;
    return nextItems.filter(
      (event, index, array) => index === array.findIndex((item) => item._id === event._id),
    );
  }, [currentUser, injectedJoinedEvent]);

  const currentEvents = activeTab === 'hosted' ? hostedEvents : joinedEvents;
  const currentFilter = activeTab === 'hosted' ? hostedFilter : joinedFilter;

  const filteredEvents = useMemo(
    () =>
      currentEvents
        .filter((event) => getEventGroup(event, activeTab) === currentFilter)
        .sort((left, right) => {
          const leftDate = new Date(`${left.date}T${left.startTime || '00:00'}`).getTime();
          const rightDate = new Date(`${right.date}T${right.startTime || '00:00'}`).getTime();
          return currentFilter === 'past' || currentFilter === 'rejected' || currentFilter === 'pending'
            ? rightDate - leftDate
            : leftDate - rightDate;
        }),
    [activeTab, currentEvents, currentFilter],
  );

  const currentCounts = useMemo(() => {
    const source = activeTab === 'hosted' ? hostedEvents : joinedEvents;
    return FILTERS.reduce((accumulator, filter) => {
      accumulator[filter.key] = source.filter((event) => getEventGroup(event, activeTab) === filter.key).length;
      return accumulator;
    }, {});
  }, [activeTab, hostedEvents, joinedEvents]);

  return (
    <div>
      <DashboardHeader title="My Events" />
      <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-2 py-4">
        <div className="mx-auto max-w-7xl px-1">
          <section className="mb-6 overflow-hidden rounded-[30px] shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
            <div className="flex flex-col gap-4 bg-[#0d9488] px-6 py-8 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                  WorkLeisure Events
                </p>
                <h1 className="mt-2 text-3xl font-bold">My Events</h1>
                <p className="mt-2 max-w-2xl text-sm text-white/85">
                  Track the events you host, the events you join, and the approval state that controls visibility.
                </p>
              </div>
              <Button
                type="white"
                onClick={() => navigate('/booking/events/create')}
                className="rounded-2xl !bg-white px-5 py-3 font-semibold !text-[#0d9488] hover:bg-slate-100"
              >
               + Create Event
              </Button>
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
                  activeTab === 'hosted'
                    ? setHostedFilter(filter.key)
                    : setJoinedFilter(filter.key)
                }
                variant={currentFilter === filter.key ? 'teal' : 'tealOutline'}
                className="rounded-2xl px-5 py-2"
              >
                {filter.label} ({currentCounts[filter.key] || 0})
              </Button>
            ))}
          </div>

          {filteredEvents.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredEvents.map((event) => (
                <EventSummaryCard
                  key={event._id}
                  event={event}
                  type={activeTab}
                  onView={(selectedEvent) =>
                    navigate('/booking/events/detail', {
                      state: {
                        selectedEvent,
                        eventType: activeTab,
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
