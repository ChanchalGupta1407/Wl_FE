import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../AdminPortalHeader';
import TablePagination from '../Pagination';
import { Button } from '../../features/BookingOverview/ui/button';
import ActionMenu from '../common/ActionMenu';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';
import Icon from '../Icon/Icon';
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
  useGetAdminEventsQuery,
  useDeleteAdminEventMutation,
} from '../../store/services/eventApi';

const statuses = ['All', 'Pending Approval', 'Approved', 'Rejected', 'Past Events'];
const EVENTS_PER_PAGE = 10;

const getStatusClass = (status) => {
  if (status === 'Approved') return 'bg-emerald-100 text-emerald-700';
  if (status === 'Rejected') return 'bg-red-100 text-red-700';
  return 'bg-amber-100 text-amber-700';
};

const isEventEditable = (event = {}) => {
  const normalizedStatus = String(event.status || '').toLowerCase();
  return (
    ['pending approval', 'pending', 'approved'].includes(normalizedStatus) &&
    getEventDateStatus(event) !== 'past'
  );
};

const getEditLockedLabel = (event = {}) => {
  const eventDateStatus = getEventDateStatus(event);
  if (eventDateStatus === 'past') return 'Past Locked';

  const normalizedStatus = String(event.status || '').toLowerCase();
  if (normalizedStatus === 'rejected') return 'Rejected Locked';
  if (normalizedStatus === 'cancelled') return 'Cancelled Locked';

  return 'Edit Unavailable';
};

const AdminAllEventsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStatus, setActiveStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const currentPath = `${location.pathname}${location.search}`;
  const fallbackBackPath =
    typeof location.state?.from === 'string' && location.state.from.trim()
      ? location.state.from
      : '/admin/dashboard';

  const [deleteAdminEvent, { isLoading: isDeleting }] = useDeleteAdminEventMutation();
  const [eventToDelete, setEventToDelete] = useState(null);

  const adminQueryParams = useMemo(
    () => ({
      ...(activeStatus !== 'All' && activeStatus !== 'Past Events' ? { status: activeStatus } : {}),
      dateFilter: activeStatus === 'Past Events' ? 'past' : 'active',
      // When activeStatus === 'All', no dateFilter is sent → backend returns ALL events
      ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
      page: currentPage,
      limit: EVENTS_PER_PAGE,
    }),
    [activeStatus, currentPage, searchTerm],
  );

  const {
    data: adminEventsResponse,
    isLoading,
    isError,
  } = useGetAdminEventsQuery(adminQueryParams);

  const events = useMemo(() => {
    const list = adminEventsResponse?.data || [];
    const seen = new Set();
    return list.filter((event) => {
      const id = String(event?._id || event?.id || '');
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [adminEventsResponse]);
  const totalCount = adminEventsResponse?.pagination?.total || 0;
  const hasActiveFilters = activeStatus !== 'All' || Boolean(searchTerm.trim());

  const handleResetFilters = () => {
    setActiveStatus('All');
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate(fallbackBackPath, { replace: true });
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete?._id) return;
    try {
      await deleteAdminEvent(eventToDelete._id).unwrap();
      toastService.success(`Event "${eventToDelete.title}" and all associated data deleted successfully.`);
      setEventToDelete(null);
    } catch (err) {
      toastService.error(err?.data?.message || err?.message || 'Failed to delete event');
    }
  };

  if (isLoading) {
    return (
      <div>
        <AdminPortalHeader title="All Events" />
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Loading events...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <AdminPortalHeader title="All Events" />
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Failed to load events</h2>
            <p className="mt-2 text-sm text-slate-500">Please try again.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminPortalHeader title="All Events" />
      <div className="mx-auto max-w-7xl px-3 py-3">
        <div className="mb-2 flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={handleBack}
            className="rounded-2xl border border-[#0d9488]/20 bg-[#0d9488] px-5 py-2 text-white shadow-sm "
          >
            ← Back
          </Button>
          <Button
            type="button"
            onClick={() => navigate('/admin/change-requests')}
            className="rounded-2xl border border-[#0d9488]/20 bg-[#0d9488] px-5 py-2 text-white shadow-sm "
          >
            View Change Requests
          </Button>
        </div>
        <section className="overflow-hidden rounded-lg bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="px-6 py-6">
            <h1 className="text-2xl font-bold">All Event Records</h1>
            <p className="mt-1 text-sm text-white">
              Review current event records by status, or switch to Past Events for events already
              gone by current date and time.
            </p>
          </div>
        </section>

        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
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
            <div className="flex flex-wrap gap-3">
              {statuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setActiveStatus(status);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
                    activeStatus === status
                      ? 'bg-[#0d9488] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0d9488]/35'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            {hasActiveFilters && (
              <Button
                // type="button"
                onClick={handleResetFilters}
                // Needs the variant, not a text colour: Button concatenates variant/size/className
                // without twMerge, so `variants.default`'s teal fill + white text win and this
                // renders as a solid primary rather than a secondary action.
                variant="tealOutline"
                className="rounded-lg px-4"
              >
                Reset Filters
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#0d9488] text-white ">
                <tr>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Title</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">
                    Category
                  </th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Host</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Venue</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Date</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Time</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Price</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Status</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => {
                  const schedule = getEventSchedule(event);
                  const actionItems = [
                    {
                      label: 'View Details',
                      icon: <Icon name="EyeVisible" className="w-5 h-5 text-slate-600" />,
                      onClick: () =>
                        navigate(`/admin/events/detail?eventId=${event._id}`, {
                          state: {
                            from: currentPath,
                            eventType: 'admin',
                            isAdminView: true,
                            eventId: event._id,
                          },
                        }),
                    },
                    isEventEditable(event)
                      ? {
                          label: 'Edit',
                          icon: <Icon name="Edit" className="w-5 h-5 text-slate-600" />,
                          onClick: () =>
                            navigate(`/admin/events/edit?eventId=${event._id}`, {
                              state: { editEvent: event, isEditMode: true, eventId: event._id },
                            }),
                        }
                      : {
                          label: getEditLockedLabel(event),
                          icon: <Icon name="Edit" className="w-5 h-5 text-slate-400" />,
                          onClick: () => {},
                          disabled: true,
                        },
                    {
                      label: 'Delete Event',
                      icon: <Icon name="Delete" className="w-5 h-5 text-red-500" />,
                      danger: true,
                      onClick: () => setEventToDelete(event),
                    },
                  ];

                  return (
                    <tr
                      key={event._id}
                      className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-5 py-4 font-semibold text-[#0d9488]">
                        <button
                          type="button"
                          title={event.title || '-'}
                          className="max-w-[220px] truncate text-nowrap text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] focus-visible:ring-offset-1"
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
                        >
                          {event.title || '-'}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        <div
                          title={formatCategoryLabel(event.category) || '-'}
                          className="max-w-[120px] truncate text-nowrap"
                        >
                          {formatCategoryLabel(event.category) || '-'}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700 text-nowrap">{event.hostName}</td>
                      <td className="px-5 py-4 text-slate-700 text-nowrap max-w-[140px] truncate ">
                        {event.venueName}
                      </td>
                      <td className="px-5 py-4 text-slate-700 text-nowrap">
                        {formatDate(schedule.date)}
                      </td>
                      <td className="px-5 py-4 text-slate-700 text-nowrap">
                        {formatTimeRange(schedule.startTime, schedule.endTime)}
                      </td>
                      <td className="px-5 py-4 text-slate-700 text-nowrap">{formatPrice(event)}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs font-semibold text-nowrap ${getStatusClass(event.status)}`}
                        >
                          {event.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <ActionMenu row={event} actions={actionItems} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {events.length === 0 && (
            <div className="px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-slate-900">No events found</h2>
              <p className="mt-2 text-sm text-slate-500">
                {activeStatus === 'Past Events'
                  ? 'There are no past events right now.'
                  : 'There are no active events in this status right now.'}
              </p>
            </div>
          )}
        </div>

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

        <DeleteConfirmationModal
          isOpen={Boolean(eventToDelete)}
          onClose={() => setEventToDelete(null)}
          onConfirm={handleConfirmDelete}
          itemType="event"
          itemName={eventToDelete?.title || ''}
        />
      </div>
    </div>
  );
};

export default AdminAllEventsPage;
