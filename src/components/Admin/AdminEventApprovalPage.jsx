import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaCheck, FaClock, FaXmark } from 'react-icons/fa6';
import AdminPortalHeader from '../AdminPortalHeader';
import TablePagination from '../Pagination';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventDateStatus,
  getEventSchedule,
} from '../../pages/EventPage/eventPageUtils';
import {
  useAdminUpdateEventMutation,
  useApproveEventMutation,
  useGetAdminEventsQuery,
  useRejectEventMutation,
} from '../../store/services/eventApi';

const EVENTS_PER_PAGE = 10;
const isAdminEditableEvent = (event) =>
  ['Pending Approval', 'Pending', 'Approved'].includes(event.status) &&
  getEventDateStatus(event) !== 'past';
const getPendingEditLabel = (event = {}) => {
  if (getEventDateStatus(event) === 'past') return 'Past Event Locked';
  return 'Edit';
};

const AdminEventApprovalPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dateFilter, setDateFilter] = useState('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const currentPath = `${location.pathname}${location.search}`;
  const [notesById, setNotesById] = useState({});
  const adminQueryParams = useMemo(
    () => ({
      status: 'Pending Approval',
      ...(selectedCategory !== 'All' ? { category: selectedCategory } : {}),
      dateFilter,
      ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
      page: currentPage,
      limit: EVENTS_PER_PAGE,
    }),
    [currentPage, dateFilter, searchTerm, selectedCategory],
  );
  const {
    data: adminEventsResponse,
    isLoading: isEventsLoading,
    isError: isEventsError,
  } = useGetAdminEventsQuery(adminQueryParams);
  const { data: categoryOptionsResponse } = useGetAdminEventsQuery({
    status: 'Pending Approval',
    page: 1,
    limit: 1000,
  });
  const { data: activeCountsResponse } = useGetAdminEventsQuery({
    status: 'Pending Approval',
    ...(selectedCategory !== 'All' ? { category: selectedCategory } : {}),
    ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
    dateFilter: 'active',
    page: 1,
    limit: 1,
  });
  const { data: pastCountsResponse } = useGetAdminEventsQuery({
    status: 'Pending Approval',
    ...(selectedCategory !== 'All' ? { category: selectedCategory } : {}),
    ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
    dateFilter: 'past',
    page: 1,
    limit: 1,
  });

  const events = useMemo(() => adminEventsResponse?.data || [], [adminEventsResponse]);
  const totalCount = adminEventsResponse?.pagination?.total || 0;

  const [approveEvent, { isLoading: isApproving }] = useApproveEventMutation();
  const [rejectEvent, { isLoading: isRejecting }] = useRejectEventMutation();
  const [adminUpdateEvent, { isLoading: isSavingNotes }] = useAdminUpdateEventMutation();

  useEffect(() => {
    setNotesById(Object.fromEntries(events.map((event) => [event._id, event.adminNotes || ''])));
  }, [events]);

  const pendingEvents = useMemo(
    () => events.filter((event) => event.status === 'Pending Approval'),
    [events],
  );

  const dateCounts = useMemo(
    () => ({
      active: activeCountsResponse?.pagination?.total || 0,
      past: pastCountsResponse?.pagination?.total || 0,
    }),
    [activeCountsResponse, pastCountsResponse],
  );

  const categories = useMemo(
    () => [
      'All',
      ...new Set(
        (categoryOptionsResponse?.data || [])
          .flatMap((event) => event.category || [])
          .filter(Boolean),
      ),
    ],
    [categoryOptionsResponse],
  );

  const handleReview = async (eventId, status) => {
    try {
      const adminNotes = notesById[eventId] || '';
      if (status === 'Approved') {
        await approveEvent({ eventId, adminNotes }).unwrap();
        toastService.success('Event approved successfully. Open View All Events to see it.');
      } else {
        await rejectEvent({ eventId, adminNotes }).unwrap();
        toastService.success('Event rejected successfully. Open View All Events to review it.');
      }
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to review event');
    }
  };

  const handleSaveNotes = async (eventId) => {
    try {
      const adminNotes = notesById[eventId] || '';
      await adminUpdateEvent({ eventId, adminNotes }).unwrap();
      toastService.success('Admin notes saved successfully.');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to save admin notes');
    }
  };

  if (isEventsLoading) {
    return (
      <div>
        <AdminPortalHeader title="Event Approvals" />
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Loading event approvals...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (isEventsError) {
    return (
      <div>
        <AdminPortalHeader title="Event Approvals" />
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Failed to load event approvals</h2>
            <p className="mt-2 text-sm text-slate-500">Please try again.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setDateFilter('active');
    setSearchTerm('');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    selectedCategory !== 'All' || dateFilter !== 'active' || Boolean(searchTerm.trim());

  return (
    <div>
      <AdminPortalHeader title="Event Approvals" />
      <div className="mx-auto max-w-7xl px-4 py-4">
        <section className="overflow-hidden rounded-xl bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="flex flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Pending Event Approvals</h1>
              <p className="mt-1 text-sm text-white/85">
                Review host submissions, update notes, and control when events become public.
              </p>
              <div className="rounded-lg bg-[#0d9488] border border-white text-white px-3 py-1 text-center flex gap-3 items-center w-28 mt-3">
                <p className="text-xs font-medium tracking-[0.16em] ">
                  {dateFilter === 'past' ? 'Past' : 'Active'}
                </p>
                <p className="mt-0 text-2xl font-bold">{totalCount}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={() => navigate('/admin/events/create')}
                className="rounded-2xl !bg-white px-5 py-3 font-semibold !text-[#0d9488] hover:bg-slate-100"
              >
                + Create Event
              </Button>
              <Button
                type="button"
                onClick={() =>
                  navigate('/admin/all-events', {
                    state: { from: currentPath },
                  })
                }
                className="rounded-2xl !bg-white px-5 py-3 font-semibold !text-[#0d9488] hover:bg-slate-100"
              >
                View All Events
              </Button>
            </div>
          </div>
        </section>

        <div className="mt-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-[280px] flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by title, host, venue, city"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">Filter by date</span>
              {[
                ['active', 'Active'],
                ['past', 'Past'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setDateFilter(key);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
                    dateFilter === key
                      ? 'bg-[#0d9488] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {label} ({dateCounts[key] || 0})
                </button>
              ))}
            </div>
            {hasActiveFilters && (
              <Button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Filter by category</span>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentPage(1);
                }}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
                  selectedCategory === category
                    ? 'bg-[#0d9488] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0d9488]/40'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {pendingEvents.length > 0 ? (
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            {pendingEvents.map((event) => {
              const isPastEvent = getEventDateStatus(event) === 'past';
              const schedule = getEventSchedule(event);

              return (
                <article
                  key={event._id}
                  className="flex h-full flex-col rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                        {formatCategoryLabel(event.category)}
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-900">{event.title}</h2>
                      <p className="mt-2 text-sm text-slate-500">{event.tagline}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isPastEvent
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {isPastEvent ? 'Past Pending Event' : 'Pending Approval'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-slate-500">Host</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.hostName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Venue</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.venueName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Venue notes</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.venueNotes?.trim() || 'No venue notes yet.'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Date</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {formatDate(schedule.date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Time</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {formatTimeRange(schedule.startTime, schedule.endTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Capacity</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.capacity}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Pricing</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatPrice(event)}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-sm text-slate-500">Address</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.location?.fullAddress || event.venueAddress}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-sm text-slate-500">Description</p>
                      <p className="mt-1 min-h-[84px] text-slate-700 line-clamp-3">
                        {event.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex-1">
                    <label
                      htmlFor={`admin-event-notes-${event._id}`}
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Admin notes
                    </label>
                    <textarea
                      id={`admin-event-notes-${event._id}`}
                      rows="4"
                      value={notesById[event._id] || ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [event._id]: e.target.value,
                        }))
                      }
                      disabled={isPastEvent}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15"
                      placeholder={
                        isPastEvent
                          ? 'Past event review is closed'
                          : 'Add moderator notes for approval or rejection'
                      }
                    />
                    <div className="mt-3 flex flex-wrap gap-3">
                      <Button
                        type="button"
                        onClick={() => handleSaveNotes(event._id)}
                        disabled={isPastEvent || isSavingNotes}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSavingNotes ? 'Saving...' : 'Save Notes'}
                      </Button>
                      <Button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/events/detail?eventId=${event._id}`, {
                            state: {
                              from: currentPath,
                              eventType: 'admin',
                              isAdminView: true,
                              eventId: event._id,
                            },
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50"
                      >
                        View Details
                      </Button>

                      <Button
                        type="button"
                        onClick={() => handleReview(event._id, 'Approved')}
                        disabled={isPastEvent || isApproving || isRejecting}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span className="inline-flex items-center gap-2">
                          <FaCheck className="h-4 w-4" />
                          Approve
                        </span>
                      </Button>
                      <Button
                        type="button"
                        onClick={() => handleReview(event._id, 'Rejected')}
                        disabled={isPastEvent || isApproving || isRejecting}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span className="inline-flex items-center gap-2">
                          <FaXmark className="h-4 w-4" />
                          Reject
                        </span>
                      </Button>
                    </div>
                  </div>

                  <div className="mt-auto pt-5 flex items-start justify-between gap-3">
                    <div className="text-sm text-slate-600">
                      {isPastEvent
                        ? 'This event date has passed, so approval review is closed.'
                        : 'Use the buttons below to review this event directly.'}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              No {dateFilter === 'past' ? 'past' : 'active'} pending events
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {dateFilter === 'past'
                ? 'There are no past pending events to review.'
                : 'Every current submitted event has already been reviewed.'}
            </p>
          </div>
        )}

        {totalCount > EVENTS_PER_PAGE && (
          <div className="mt-4">
            <TablePagination
              page={currentPage}
              totalCount={totalCount}
              itemsPerPage={EVENTS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEventApprovalPage;
