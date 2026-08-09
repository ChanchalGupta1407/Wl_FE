import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../AdminPortalHeader';
import TablePagination from '../Pagination';
import { Button } from '../../features/BookingOverview/ui/button';
import Icon from '../Icon/Icon';
import {
  formatDate,
  formatTimeRange,
  getEventSchedule,
} from '../../pages/EventPage/eventPageUtils';
import { useGetAdminEventsQuery } from '../../store/services/eventApi';

const REQUESTS_PER_PAGE = 10;
const roleTabs = [
  { label: 'All Requests', value: 'all' },
  { label: 'Working Professional', value: 'professional' },
  { label: 'Entity', value: 'entity_manager' },
];

const getRoleLabel = (source = '') => {
  if (source === 'entity_manager') return 'Entity';
  if (source === 'professional') return 'Working Professional';
  return 'Unknown';
};

const getRoleBadgeClass = (source = '') => {
  if (source === 'entity_manager') return 'bg-blue-100 text-blue-700';
  if (source === 'professional') return 'bg-emerald-100 text-emerald-700';
  return 'bg-slate-100 text-slate-700';
};

const getRoleDescription = (source = '') => {
  if (source === 'entity_manager') return 'Entity manager requested event updates';
  if (source === 'professional') return 'Working professional requested event updates';
  return 'Request role not available';
};

const formatRequestedFieldsPreview = (event = {}) => {
  const requestedFields = Array.isArray(event.changeRequest?.requestedFields)
    ? event.changeRequest.requestedFields
    : [];
  if (!requestedFields.length) {
    return event.changeRequest?.sections || 'Not specified';
  }

  return requestedFields
    .map((field) => field?.label)
    .filter(Boolean)
    .join(', ');
};

const getRequestedFieldsSummary = (event = {}) => {
  const requestedFields = Array.isArray(event.changeRequest?.requestedFields)
    ? event.changeRequest.requestedFields
    : [];
  const sectionList = String(event.changeRequest?.sections || '')
    .split(',')
    .map((section) => section.trim())
    .filter(Boolean);

  const labels = requestedFields.map((field) => field?.label).filter(Boolean);
  const previewItems = (labels.length ? labels : sectionList).slice(0, 2);
  const totalCount = labels.length || sectionList.length;

  return {
    count: totalCount,
    preview: previewItems.join(', ') || 'Not specified',
    hasMore: totalCount > previewItems.length,
  };
};

const getRequestDetailsSummary = (event = {}, roleSource = '') => {
  const requestedFieldsCount = Array.isArray(event.changeRequest?.requestedFields)
    ? event.changeRequest.requestedFields.length
    : 0;
  const requestedImagesCount = Array.isArray(event.changeRequest?.images)
    ? event.changeRequest.images.length
    : 0;
  const sections = String(event.changeRequest?.sections || '')
    .split(',')
    .map((section) => section.trim())
    .filter(Boolean);
  const details = String(event.changeRequest?.details || '').trim();

  return {
    headline:
      sections[0] ||
      (requestedFieldsCount ? `${requestedFieldsCount} field update request` : 'Change request'),
    meta: [
      requestedFieldsCount
        ? `${requestedFieldsCount} field${requestedFieldsCount > 1 ? 's' : ''}`
        : '',
      requestedImagesCount
        ? `${requestedImagesCount} image${requestedImagesCount > 1 ? 's' : ''}`
        : '',
    ]
      .filter(Boolean)
      .join(' • '),
    preview: details || getRoleDescription(roleSource),
    hasMore: details.length > 90 || details.includes('\n') || sections.length > 1,
  };
};

const AdminEventChangeRequestsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeRole, setActiveRole] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const currentPath = `${location.pathname}${location.search}`;

  const queryParams = useMemo(
    () => ({
      changeRequestStatus: 'pending',
      ...(activeRole !== 'all' ? { requesterRole: activeRole } : {}),
      ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
      page: currentPage,
      limit: REQUESTS_PER_PAGE,
    }),
    [activeRole, currentPage, searchTerm],
  );

  const { data: adminEventsResponse, isLoading, isError } = useGetAdminEventsQuery(queryParams);
  const { data: allRequestsCountResponse } = useGetAdminEventsQuery({
    changeRequestStatus: 'pending',
    page: 1,
    limit: 1,
  });
  const { data: professionalRequestsCountResponse } = useGetAdminEventsQuery({
    changeRequestStatus: 'pending',
    requesterRole: 'professional',
    page: 1,
    limit: 1,
  });
  const { data: entityRequestsCountResponse } = useGetAdminEventsQuery({
    changeRequestStatus: 'pending',
    requesterRole: 'entity_manager',
    page: 1,
    limit: 1,
  });
  const events = useMemo(() => adminEventsResponse?.data || [], [adminEventsResponse]);
  const totalCount = adminEventsResponse?.pagination?.total || 0;
  const roleCounts = useMemo(
    () => ({
      all: allRequestsCountResponse?.pagination?.total || 0,
      professional: professionalRequestsCountResponse?.pagination?.total || 0,
      entity_manager: entityRequestsCountResponse?.pagination?.total || 0,
    }),
    [allRequestsCountResponse, entityRequestsCountResponse, professionalRequestsCountResponse],
  );

  if (isLoading) {
    return (
      <div>
        <AdminPortalHeader title="Event Change Requests" />
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Loading change requests...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <AdminPortalHeader title="Event Change Requests" />
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Failed to load change requests</h2>
            <p className="mt-2 text-sm text-slate-500">Please try again.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminPortalHeader title="Event Change Requests" />
      <div className="mx-auto max-w-7xl px-3 py-3">
        <div className="mb-2 flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => navigate('/admin/all-events', { replace: true })}
            className="rounded-lg border border-[#0d9488]/20 bg-[#0d9488] px-4 py-2 text-white shadow-sm"
          >
            <Icon name="ArrrowLeftWhite" className="w-8 h-8 " /> Back To All Events
          </Button>
        </div>

        <section className="overflow-hidden rounded-lg bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="flex flex-col gap-4 px-6 py-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Pending Change Requests</h1>
              <p className="mt-1 text-sm text-white">
                Review all event change requests directly and switch tabs to see which role
                submitted them.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {roleTabs.map((tab) => (
                <div
                  key={tab.value}
                  className="rounded-lg border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
                    {tab.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold">{roleCounts[tab.value] || 0}</p>
                </div>
              ))}
            </div>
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
                placeholder="Search by event, host, venue, city"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              {roleTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setActiveRole(tab.value);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
                    activeRole === tab.value
                      ? 'bg-[#0d9488] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0d9488]/35'
                  }`}
                >
                  {tab.label} ({roleCounts[tab.value] || 0})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#0d9488] text-white">
                <tr>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Event</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Role</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Host</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Venue</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Date</th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Time</th>
                  {/* <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-2 font-semibold">
                    Requested Fields
                  </th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-2 font-semibold">
                    Request Details
                  </th> */}
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">
                    Requested On
                  </th>
                  <th className="sticky top-0 z-10 bg-[#0d9488] px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {events.length ? (
                  events.map((event) => {
                    const schedule = getEventSchedule(event);
                    const roleSource = event.requesterRole || event.source;
                    const requestedFieldsSummary = getRequestedFieldsSummary(event);
                    const requestDetailsSummary = getRequestDetailsSummary(event, roleSource);
                    return (
                      <tr key={event._id} className="border-t border-slate-100">
                        <td className="px-5 py-2 font-semibold text-slate-900 text-nowrap">
                          {event.title || '-'}
                        </td>
                        <td className="px-5 py-2">
                          <span
                            className={`rounded-lg px-3 py-1 text-xs font-semibold ${getRoleBadgeClass(roleSource)}`}
                          >
                            {getRoleLabel(roleSource)}
                          </span>
                        </td>
                        <td className="px-5 py-2 text-slate-700 text-nowrap">
                          {event.hostName || '-'}
                        </td>
                        <td className="px-5 py-2 text-slate-700 text-nowrap">
                          {event.venueName || '-'}
                        </td>
                        <td className="px-5 py-2 text-slate-700 text-nowrap">
                          {formatDate(schedule.date)}
                        </td>
                        <td className="px-5 py-2 text-slate-700 text-nowrap">
                          {formatTimeRange(schedule.startTime, schedule.endTime)}
                        </td>
                        {/* <td className="px-5 py-2 text-slate-700">
                          <div className="max-w-[250px]">
                            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                              <p className="text-sm font-semibold text-slate-900">
                                {requestedFieldsSummary.count
                                  ? `${requestedFieldsSummary.count} requested field${
                                      requestedFieldsSummary.count > 1 ? 's' : ''
                                    }`
                                  : 'Requested sections'}
                              </p>
                              <p
                                title={formatRequestedFieldsPreview(event)}
                                className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500"
                              >
                                {requestedFieldsSummary.preview}
                              </p>
                              {requestedFieldsSummary.hasMore && (
                                <span className="mt-2 inline-flex rounded-full bg-[#0d9488]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0d9488]">
                                  + more
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-2 text-slate-700">
                          <div className="max-w-[280px]">
                            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                              <p className="text-sm font-semibold text-slate-900">
                                {requestDetailsSummary.headline}
                              </p>
                              {requestDetailsSummary.meta && (
                                <p className="mt-1 text-xs font-medium text-[#0d9488]">
                                  {requestDetailsSummary.meta}
                                </p>
                              )}
                              <p
                                title={requestDetailsSummary.preview}
                                className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500"
                              >
                                {requestDetailsSummary.preview}
                              </p>
                              {requestDetailsSummary.hasMore && (
                                <span className="mt-2 inline-flex rounded-full bg-[#0d9488]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0d9488]">
                                  + more
                                </span>
                              )}
                            </div>
                          </div>
                        </td> */}
                        <td className="px-5 py-2 text-slate-700 text-nowrap">
                          {event.changeRequest?.requestedAt
                            ? formatDate(event.changeRequest.requestedAt)
                            : '-'}
                        </td>
                        <td className="px-5 py-2">
                          <button
                            type="button"
                            aria-label={`View change request for ${event.title || 'event'}`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]"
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
                            className="text-nowrap"
                          >
                            <Icon name="EyeVisible" className="w-10 h-10" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="10" className="px-6 py-12 text-center text-sm text-slate-500">
                      No pending change requests found for this role tab.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {totalCount > REQUESTS_PER_PAGE && (
          <div className="mt-4 flex justify-center">
            {/* Prop names must match TablePagination's contract (`page`/`totalCount`) — passing
                `currentPage`/`totalItems` left totalCount at its 0 default, so totalPages computed
                to 1 and both Prev and Next stayed disabled past the first page. */}
            <TablePagination
              page={currentPage}
              totalCount={totalCount}
              itemsPerPage={REQUESTS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEventChangeRequestsPage;
