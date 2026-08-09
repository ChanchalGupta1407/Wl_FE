import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import DashboardHeader from '../../../components/DashboardHeader';
import { Button } from '../../BookingOverview/ui/button';
import toastService from '../../../utils/toastService';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventDateStatus,
  getEventSchedule,
} from '../../../pages/EventPage/eventPageUtils';
import {
  useGetMyEventsQuery,
  useGetVenuePendingEventsQuery,
  useApproveVenueEventMutation,
  useRejectVenueEventMutation,
  useUpdateEventMutation,
} from '../../../store/services/eventApi';

const getEventDisplayStatus = (event) => {
  if (event.status === 'Rejected') return 'Rejected';
  if (event.status === 'Approved' && event.venueApprovalStatus !== 'Approved') {
    return 'Admin Approved';
  }
  if (event.status === 'Approved') return 'Approved';
  if (event.venueApprovalStatus === 'Approved') return 'Venue Approved';
  return event.status || 'Pending Approval';
};

const getHostedGroup = (event) => {
  if (getEventDateStatus(event) === 'past') {
    return 'past';
  }

  if (event.status === 'Approved' || event.venueApprovalStatus === 'Approved') {
    return 'active';
  }
  return 'active';
};

const getApprovalGroup = (event) => {
  if (String(event.venueApprovalStatus || '') === 'Rejected') return 'rejected';

  return getEventDateStatus(event) === 'past'
    ? 'past'
    : String(event.status || '') === 'Approved' ||
        String(event.venueApprovalStatus || 'Pending') === 'Approved'
      ? 'active'
      : 'pending';
};

const isEditableHostedEvent = (event = {}) => {
  const normalizedStatus = String(event.status || '').toLowerCase();
  return (
    ['pending approval', 'pending'].includes(normalizedStatus) &&
    getEventDateStatus(event) !== 'past'
  );
};

const EntityEvent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state?.auth?.user);
  const currentUserId = currentUser?.id || currentUser?._id;
  const [activeMode, setActiveMode] = useState('hosted');
  const [activeFilter, setActiveFilter] = useState('active');
  const [approvalFilter, setApprovalFilter] = useState('pending');
  const [notesById, setNotesById] = useState({});
  const {
    data: myEventsResponse,
    isLoading: isHostedEventsLoading,
    isError: isHostedEventsError,
  } = useGetMyEventsQuery();
  const hostedEvents = useMemo(() => myEventsResponse?.hosted || [], [myEventsResponse]);

  const {
    data: approvalEventsResponse,
    isLoading: isApprovalEventsLoading,
    isError: isApprovalEventsError,
  } = useGetVenuePendingEventsQuery();
  const approvalEvents = useMemo(
    () =>
      (approvalEventsResponse?.data || []).filter(
        (event) => String(event.createdBy || event.hostId || '') !== String(currentUserId || ''),
      ),
    [approvalEventsResponse, currentUserId],
  );

  const [approveEvent, { isLoading: isApproving }] = useApproveVenueEventMutation();
  const [rejectEvent, { isLoading: isRejecting }] = useRejectVenueEventMutation();
  const [updateEvent, { isLoading: isSavingNotes }] = useUpdateEventMutation();

  useEffect(() => {
    if (location.state?.activeMode) {
      setActiveMode(location.state.activeMode);
    }
    if (location.state?.activeFilter) {
      setActiveFilter(location.state.activeFilter);
    }
    if (location.state?.approvalFilter) {
      setApprovalFilter(location.state.approvalFilter);
    }
  }, [location.state]);

  useEffect(() => {
    setNotesById(
      Object.fromEntries(approvalEvents.map((event) => [event._id, event.venueNotes || ''])),
    );
  }, [approvalEvents]);

  const counts = useMemo(
    () =>
      ['active', 'past'].reduce((accumulator, key) => {
        accumulator[key] = hostedEvents.filter((event) => getHostedGroup(event) === key).length;
        return accumulator;
      }, {}),
    [hostedEvents],
  );

  const filteredHostedEvents = useMemo(
    () => hostedEvents.filter((event) => getHostedGroup(event) === activeFilter),
    [activeFilter, hostedEvents],
  );

  const approvalCounts = useMemo(
    () =>
      ['pending', 'active', 'past', 'rejected'].reduce((accumulator, key) => {
        accumulator[key] = approvalEvents.filter((event) => getApprovalGroup(event) === key).length;
        return accumulator;
      }, {}),
    [approvalEvents],
  );

  const filteredApprovalEvents = useMemo(
    () => approvalEvents.filter((event) => getApprovalGroup(event) === approvalFilter),
    [approvalEvents, approvalFilter],
  );

  const handleVenueReview = async (eventId, status) => {
    try {
      const venueNotes = notesById[eventId] || '';
      if (status === 'Approved') {
        await approveEvent({ eventId, venueNotes }).unwrap();
      } else {
        await rejectEvent({ eventId, venueNotes }).unwrap();
      }
      // The query will automatically refetch due to RTK Query
    } catch (err) {
      void err;
    }
  };

  const handleSaveVenueNotes = async (eventId) => {
    try {
      await updateEvent({
        eventId,
        venueNotes: notesById[eventId] || '',
      }).unwrap();
      toastService.success('Venue notes saved successfully');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to save venue notes');
    }
  };

  return (
    <div>
      <DashboardHeader title="Entity Events" />
      <div className="min-h-screen bg-gradient-to-br md:pt-0 pt-10 from-[#e6fffb] via-white to-[#f0fdfa] px-2 py-4">
        <div className="mx-auto max-w-7xl px-1">
          <section className="mb-6 overflow-hidden rounded-xl shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
            <div className="flex flex-col gap-4 bg-[#0d9488] px-4 sm:px-6 py-6 sm:py-8 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                  Venue Event Console
                </p>
                <h1 className="mt-2 text-xl sm:text-2xl md:text-3xl font-bold">Entity Events</h1>
                <p className="mt-2 max-w-2xl text-xs sm:text-sm text-white/85">
                  Track entity-hosted events separately from outside host requests that need venue
                  review.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => navigate('/entity-manager/events/create')}
                className="w-full sm:w-auto rounded-2xl !bg-white px-4 sm:px-5 py-2 text-xs sm:text-base font-semibold !text-[#0d9488] hover:bg-slate-100"
              >
                + Create Event
              </Button>
            </div>
          </section>

          <div className="mb-4 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
            <Button
              type="button"
              onClick={() => {
                setActiveMode('hosted');
                setActiveFilter('active');
              }}
              variant={activeMode === 'hosted' ? 'teal' : 'tealOutline'}
              className="w-full sm:w-auto rounded-2xl px-4 sm:px-5 py-2 text-xs sm:text-base"
            >
              Entity Hosted Events
            </Button>
            <Button
              type="button"
              onClick={() => {
                setActiveMode('approvals');
                setApprovalFilter('pending');
              }}
              variant={activeMode === 'approvals' ? 'teal' : 'tealOutline'}
              className="w-full sm:w-auto rounded-2xl px-4 sm:px-5 py-2 text-xs sm:text-base"
            >
              Venue Review Requests ({approvalCounts.pending || 0})
            </Button>
          </div>

          {activeMode === 'hosted' ? (
            <>
              <div className="mb-6 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
                {[
                  ['active', 'Active'],
                  ['past', 'Past'],
                ].map(([key, label]) => (
                  <Button
                    key={key}
                    type="button"
                    onClick={() => setActiveFilter(key)}
                    variant={activeFilter === key ? 'teal' : 'tealOutline'}
                    className="w-full sm:w-auto rounded-2xl px-4 sm:px-5 py-2 text-xs sm:text-base"
                  >
                    {label} ({counts[key] || 0})
                  </Button>
                ))}
              </div>

              {isHostedEventsLoading ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-4 sm:px-6 py-10 sm:py-14 text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    Loading hosted events...
                  </h2>
                </div>
              ) : isHostedEventsError ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-4 sm:px-6 py-10 sm:py-14 text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    Failed to load hosted events
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-500">
                    Please refresh and try again.
                  </p>
                </div>
              ) : filteredHostedEvents.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-1 md:grid-cols-2">
                  {filteredHostedEvents.map((event) =>
                    (() => {
                      const schedule = getEventSchedule(event);

                      return (
                        <article
                          key={event._id}
                          className="rounded-[28px] border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                                Entity Hosted Event
                              </p>
                              <h3 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 line-clamp-2">
                                {event.title}
                              </h3>
                              <p className="mt-2 text-xs sm:text-sm text-slate-500 line-clamp-2">
                                {event.tagline}
                              </p>
                            </div>
                            <span className="rounded-full bg-[#f8fffe] px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-semibold text-[#0d9488] whitespace-nowrap">
                              {getEventDisplayStatus(event)}
                            </span>
                          </div>

                          <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs sm:text-sm text-slate-500">Date</p>
                              <p className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                                {formatDate(schedule.date)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm text-slate-500">Time</p>
                              <p className="mt-1 text-xs sm:text-base font-semibold text-slate-900">
                                {formatTimeRange(schedule.startTime, schedule.endTime)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm text-slate-500">Category</p>
                              <p className="mt-1 text-xs sm:text-base font-semibold text-slate-900">
                                {formatCategoryLabel(event.category)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm text-slate-500">Pricing</p>
                              <p className="mt-1 text-xs sm:text-base font-semibold text-slate-900">
                                {formatPrice(event)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-5 rounded-2xl border border-primary bg-white p-3 sm:p-4 text-xs sm:text-sm">
                            <p className="font-semibold text-[#0d9488]">Admin notes</p>
                            <p className="mt-1">
                              {event.adminNotes?.trim() || 'No admin notes yet.'}
                            </p>
                          </div>

                          <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
                            <Button
                              type="button"
                              onClick={() =>
                                navigate(`/entity-manager/events/detail?eventId=${event._id}`, {
                                  state: { eventType: 'hosted', eventId: event._id },
                                })
                              }
                              className="w-full sm:w-auto rounded-2xl border border-[#0d9488] bg-[#0d9488] px-4 sm:px-5 py-2 text-xs sm:text-base text-white"
                            >
                              View Details
                            </Button>
                            {isEditableHostedEvent(event) && (
                              <Button
                                type="button"
                                onClick={() =>
                                  navigate(`/entity-manager/events/create?eventId=${event._id}`, {
                                    state: {
                                      editEvent: event,
                                      isEditMode: true,
                                      eventId: event._id,
                                    },
                                  })
                                }
                                className="w-full sm:w-auto rounded-2xl bg-[#0d9488] px-4 sm:px-5 py-2 text-xs sm:text-base text-white hover:bg-[#0f766e]"
                              >
                                Edit Event
                              </Button>
                            )}
                          </div>
                        </article>
                      );
                    })(),
                  )}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-4 sm:px-6 py-10 sm:py-14 text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    No entity-hosted events here
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-500">
                    There are no {activeFilter} entity-hosted events right now.
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-6 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
                {[
                  ['pending', 'Pending Review'],
                  ['active', 'Active'],
                  ['past', 'Past'],
                  ['rejected', 'Rejected'],
                ].map(([key, label]) => (
                  <Button
                    key={key}
                    type="button"
                    onClick={() => setApprovalFilter(key)}
                    variant={approvalFilter === key ? 'teal' : 'tealOutline'}
                    className="w-full sm:w-auto rounded-2xl px-4 sm:px-5 py-2 text-xs sm:text-base"
                  >
                    {label} ({approvalCounts[key] || 0})
                  </Button>
                ))}
              </div>

              {isApprovalEventsLoading ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-4 sm:px-6 py-10 sm:py-14 text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    Loading venue approvals...
                  </h2>
                </div>
              ) : isApprovalEventsError ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-4 sm:px-6 py-10 sm:py-14 text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    Failed to load venue approvals
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-500">
                    Please refresh and try again.
                  </p>
                </div>
              ) : filteredApprovalEvents.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-1 md:grid-cols-2">
                  {filteredApprovalEvents.map((event) => {
                    const schedule = getEventSchedule(event);
                    const isPastEvent = getEventDateStatus(event) === 'past';
                    const isVenueApproved = event.venueApprovalStatus === 'Approved';
                    const isVenueRejected = event.venueApprovalStatus === 'Rejected';
                    const isAdminApproved = event.status === 'Approved';
                    const isEntityReviewLocked =
                      isPastEvent || isVenueApproved || isVenueRejected || isAdminApproved;

                    return (
                      <article
                        key={event._id}
                        className="rounded-[28px] border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                              External Host Request
                            </p>
                            <h3 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 line-clamp-2">
                              {event.title}
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-slate-500 line-clamp-2">
                              Submitted by {event.hostName} for {event.venueName}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-semibold whitespace-nowrap ${
                              isVenueApproved
                                ? 'bg-emerald-100 text-emerald-700'
                                : isVenueRejected
                                  ? 'bg-red-100 text-red-700'
                                  : isAdminApproved
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {isVenueApproved
                              ? 'Venue Approved'
                              : isVenueRejected
                                ? 'Venue Rejected'
                                : isAdminApproved
                                  ? 'Admin Approved, Venue Pending'
                                  : 'Pending Venue Review'}
                          </span>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs sm:text-sm text-slate-500">Date</p>
                            <p className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                              {formatDate(schedule.date)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm text-slate-500">Time</p>
                            <p className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                              {formatTimeRange(schedule.startTime, schedule.endTime)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm text-slate-500">Category</p>
                            <p className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                              {formatCategoryLabel(event.category)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm text-slate-500">Capacity</p>
                            <p className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                              {event.capacity}
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p className="text-xs sm:text-sm text-slate-500">Description</p>
                            <p className="mt-1 text-xs sm:text-base text-slate-700">
                              {event.description}
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p className="text-xs sm:text-sm text-slate-500">Admin notes</p>
                            <p className="mt-1 text-xs sm:text-base text-slate-700">
                              {event.adminNotes?.trim() || 'No admin notes yet.'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5">
                          <label
                            htmlFor={`venue-notes-${event._id}`}
                            className="mb-2 block text-xs sm:text-sm font-semibold text-slate-700"
                          >
                            Venue notes
                          </label>
                          <textarea
                            id={`venue-notes-${event._id}`}
                            rows="4"
                            value={notesById[event._id] || ''}
                            onChange={(e) =>
                              setNotesById((prev) => ({
                                ...prev,
                                [event._id]: e.target.value,
                              }))
                            }
                            disabled={isEntityReviewLocked}
                            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15"
                            placeholder={
                              isPastEvent
                                ? 'Past event review is closed'
                                : isVenueRejected
                                  ? 'Venue rejection already submitted.'
                                  : isAdminApproved
                                    ? 'Admin already approved this event. Venue review is view-only.'
                                    : isVenueApproved
                                      ? 'Venue approval already submitted.'
                                      : 'Add venue-specific approval notes'
                            }
                          />
                        </div>

                        <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
                          <Button
                            type="button"
                            onClick={() =>
                              navigate(`/entity-manager/events/detail?eventId=${event._id}`, {
                                state: {
                                  eventType: 'approval',
                                  eventId: event._id,
                                  activeMode: 'approvals',
                                  approvalFilter,
                                },
                              })
                            }
                            className="w-full sm:w-auto rounded-2xl border border-[#0d9488] bg-white px-4 sm:px-5 py-2 text-xs sm:text-base text-[#0d9488] hover:bg-[#f0fdfa]"
                          >
                            View Details
                          </Button>
                          {!isEntityReviewLocked ? (
                            <>
                              <Button
                                type="button"
                                disabled={isSavingNotes || isApproving || isRejecting}
                                onClick={() => handleSaveVenueNotes(event._id)}
                                className="w-full sm:w-auto rounded-2xl border border-slate-200 bg-white px-4 sm:px-5 md:py-2 py-1 text-xs sm:text-base text-slate-700 hover:bg-slate-50"
                              >
                                Save Notes
                              </Button>
                              <Button
                                type="button"
                                onClick={() =>
                                  navigate(`/entity-manager/events/create?eventId=${event._id}`, {
                                    state: {
                                      editEvent: event,
                                      isEditMode: true,
                                      eventId: event._id,
                                      eventType: 'approval',
                                      activeMode: 'approvals',
                                      approvalFilter,
                                    },
                                  })
                                }
                                className="w-full sm:w-auto rounded-2xl border border-[#0d9488] bg-white px-4 sm:px-5 md:py-2 py-1 text-xs sm:text-base text-[#0d9488] hover:bg-[#f0fdfa]"
                              >
                                Edit Event
                              </Button>
                              <Button
                                type="button"
                                disabled={isApproving || isRejecting}
                                onClick={() => handleVenueReview(event._id, 'Approved')}
                                className="w-full sm:w-auto rounded-2xl bg-[#0d9488] px-4 sm:px-5 md:py-2 py-1 text-xs sm:text-base text-white hover:bg-[#0f766e]"
                              >
                                Approve
                              </Button>
                              <Button
                                type="button"
                                disabled={isApproving || isRejecting}
                                onClick={() => handleVenueReview(event._id, 'Rejected')}
                                className="w-full sm:w-auto rounded-2xl border border-red-200 bg-white px-4 sm:px-5 md:py-2 py-1 text-xs sm:text-base text-red-600 hover:bg-red-50"
                              >
                                Reject
                              </Button>
                            </>
                          ) : isPastEvent ? (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-600">
                              This event date has passed, so venue review is closed.
                            </div>
                          ) : isVenueRejected ? (
                            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                              Venue rejected this event request.
                            </div>
                          ) : isAdminApproved ? (
                            <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs sm:text-sm text-blue-800">
                              Admin has already approved this event, so entity can only view it now.
                            </div>
                          ) : (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-800">
                              Venue approved. Awaiting final admin approval.
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-4 sm:px-6 py-10 sm:py-14 text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    No venue approvals in this section
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-500">
                    There are no {approvalFilter} venue approvals right now.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EntityEvent;
