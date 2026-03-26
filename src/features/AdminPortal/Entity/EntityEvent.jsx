import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import DashboardHeader from '../../../components/DashboardHeader';
import { Button } from '../../BookingOverview/ui/button';
import {
  getEventsForVenueOwner,
  getHostedEventsForUser,
  initializeEventStore,
  reviewEvent,
} from '../../../pages/EventPage/eventStore';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventDateStatus,
} from '../../../pages/EventPage/eventPageUtils';

const getHostedGroup = (event) => {
  if (event.status === 'Rejected') return 'rejected';
  if (event.status === 'Pending Approval') return 'pending';
  return getEventDateStatus(event.date) === 'past' ? 'past' : 'active';
};

const EntityEvent = () => {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state?.auth?.user);
  const venueId = currentUser?.entity_id || currentUser?.id || currentUser?._id;
  const currentUserId = currentUser?.id || currentUser?._id;

  const [refreshKey, setRefreshKey] = useState(0);
  const [activeMode, setActiveMode] = useState('hosted');
  const [activeFilter, setActiveFilter] = useState('active');
  const [notesById, setNotesById] = useState({});

  useEffect(() => {
    initializeEventStore();
  }, []);

  const hostedEvents = useMemo(() => getHostedEventsForUser(currentUser), [currentUser, refreshKey]);

  const approvalEvents = useMemo(
    () =>
      getEventsForVenueOwner(venueId).filter(
        (event) =>
          event.status === 'Pending Approval' &&
          String(event.createdBy || event.hostId || '') !== String(currentUserId || ''),
      ),
    [currentUserId, refreshKey, venueId],
  );

  useEffect(() => {
    setNotesById(
      Object.fromEntries(approvalEvents.map((event) => [event._id, event.internalNotes || ''])),
    );
  }, [approvalEvents]);

  const counts = useMemo(
    () =>
      ['active', 'past', 'pending', 'rejected'].reduce((accumulator, key) => {
        accumulator[key] = hostedEvents.filter((event) => getHostedGroup(event) === key).length;
        return accumulator;
      }, {}),
    [hostedEvents],
  );

  const filteredHostedEvents = useMemo(
    () => hostedEvents.filter((event) => getHostedGroup(event) === activeFilter),
    [activeFilter, hostedEvents],
  );

  const handleVenueReview = (eventId, status) => {
    reviewEvent(eventId, {
      status,
      internalNotes: notesById[eventId] || '',
    });
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div>
      <DashboardHeader title="Entity Events" />
      <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-2 py-4">
        <div className="mx-auto max-w-7xl px-1">
          <section className="mb-6 overflow-hidden rounded-[30px] shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
            <div className="flex flex-col gap-4 bg-[#0d9488] px-6 py-8 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                  Venue Event Console
                </p>
                <h1 className="mt-2 text-3xl font-bold">Entity Events</h1>
                <p className="mt-2 max-w-2xl text-sm text-white/85">
                  Manage events hosted by your entity and approve third-party host submissions for your venue.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => navigate('/entity-manager/events/create')}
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
                setActiveMode('hosted');
                setActiveFilter('active');
              }}
              variant={activeMode === 'hosted' ? 'teal' : 'tealOutline'}
              className="rounded-2xl px-5 py-2"
            >
              My Hosted Events
            </Button>
            <Button
              type="button"
              onClick={() => setActiveMode('approvals')}
              variant={activeMode === 'approvals' ? 'amber' : 'amberOutline'}
              className="rounded-2xl px-5 py-2"
            >
              Venue Approvals ({approvalEvents.length})
            </Button>
          </div>

          {activeMode === 'hosted' ? (
            <>
              <div className="mb-6 flex flex-wrap gap-3">
                {[
                  ['active', 'Active'],
                  ['past', 'Past'],
                  ['pending', 'Pending Approval'],
                  ['rejected', 'Rejected'],
                ].map(([key, label]) => (
                  <Button
                    key={key}
                    type="button"
                    onClick={() => setActiveFilter(key)}
                    variant={activeFilter === key ? 'teal' : 'tealOutline'}
                    className="rounded-2xl px-5 py-2"
                  >
                    {label} ({counts[key] || 0})
                  </Button>
                ))}
              </div>

              {filteredHostedEvents.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredHostedEvents.map((event) => (
                    <article key={event._id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                            Hosted Event
                          </p>
                          <h3 className="mt-2 text-xl font-bold text-slate-900">{event.title}</h3>
                          <p className="mt-2 text-sm text-slate-500">{event.tagline}</p>
                        </div>
                        <span className="rounded-full bg-[#f8fffe] px-3 py-1 text-xs font-semibold text-[#0d9488]">
                          {event.status}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-sm text-slate-500">Date</p>
                          <p className="mt-1 font-semibold text-slate-900">{formatDate(event.date)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">Time</p>
                          <p className="mt-1 font-semibold text-slate-900">
                            {formatTimeRange(event.startTime, event.endTime)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">Category</p>
                          <p className="mt-1 font-semibold text-slate-900">{formatCategoryLabel(event.category)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">Pricing</p>
                          <p className="mt-1 font-semibold text-slate-900">{formatPrice(event)}</p>
                        </div>
                      </div>

                      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                        <p className="font-semibold">Internal notes</p>
                        <p className="mt-1">{event.internalNotes?.trim() || 'No notes yet.'}</p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <Button
                          type="button"
                          onClick={() =>
                            navigate('/entity-manager/events/detail', {
                              state: { selectedEvent: event, eventType: 'hosted' },
                            })
                          }
                          className="rounded-2xl border border-[#0d9488] bg-white px-5 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
                        >
                          View Details
                        </Button>
                        {event.status !== 'Rejected' && getEventDateStatus(event.date) !== 'past' && (
                          <Button
                            type="button"
                            onClick={() =>
                              navigate('/entity-manager/events/create', {
                                state: { editEvent: event, isEditMode: true },
                              })
                            }
                            className="rounded-2xl bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
                          >
                            Edit Event
                          </Button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                  <h2 className="text-xl font-bold text-slate-900">No hosted events here</h2>
                  <p className="mt-2 text-sm text-slate-500">
                    There are no {activeFilter} entity-hosted events right now.
                  </p>
                </div>
              )}
            </>
          ) : approvalEvents.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {approvalEvents.map((event) => (
                <article key={event._id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                        Venue Approval
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-slate-900">{event.title}</h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Submitted by {event.hostName} for {event.venueName}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      Pending Approval
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-slate-500">Date</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatDate(event.date)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Time</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {formatTimeRange(event.startTime, event.endTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Category</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatCategoryLabel(event.category)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Capacity</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.capacity}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-sm text-slate-500">Description</p>
                      <p className="mt-1 text-slate-700">{event.description}</p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Venue notes</label>
                    <textarea
                      rows="4"
                      value={notesById[event._id] || ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [event._id]: e.target.value,
                        }))
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15"
                      placeholder="Add venue-specific approval notes"
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      onClick={() =>
                        navigate('/entity-manager/events/detail', {
                          state: { selectedEvent: event, eventType: 'hosted' },
                        })
                      }
                      className="rounded-2xl border border-[#0d9488] bg-white px-5 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
                    >
                      View Details
                    </Button>
                    <Button
                      type="button"
                      onClick={() => handleVenueReview(event._id, 'Approved')}
                      className="rounded-2xl bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
                    >
                      Approve
                    </Button>
                    <Button
                      type="button"
                      onClick={() => handleVenueReview(event._id, 'Rejected')}
                      className="rounded-2xl border border-red-200 bg-white px-5 py-2 text-red-600 hover:bg-red-50"
                    >
                      Reject
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-slate-900">No venue approvals pending</h2>
              <p className="mt-2 text-sm text-slate-500">
                New host submissions for this venue will appear here for review.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EntityEvent;
