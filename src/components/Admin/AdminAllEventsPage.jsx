import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../AdminPortalHeader';
import { Button } from '../../features/BookingOverview/ui/button';
import { getStoredEvents, initializeEventStore } from '../../pages/EventPage/eventStore';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
} from '../../pages/EventPage/eventPageUtils';

const statuses = ['All', 'Pending Approval', 'Approved', 'Rejected'];

const getStatusClass = (status) => {
  if (status === 'Approved') return 'bg-emerald-100 text-emerald-700';
  if (status === 'Rejected') return 'bg-red-100 text-red-700';
  return 'bg-amber-100 text-amber-700';
};

const isEventEditable = (status) => status === 'Pending Approval';

const AdminAllEventsPage = () => {
  const navigate = useNavigate();
  const [activeStatus, setActiveStatus] = useState('All');
  const [events, setEvents] = useState([]);

  useEffect(() => {
    initializeEventStore();
    setEvents(getStoredEvents());
  }, []);

  const filteredEvents = useMemo(
    () =>
      activeStatus === 'All' ? events : events.filter((event) => event.status === activeStatus),
    [activeStatus, events],
  );

  return (
    <div>
      <AdminPortalHeader title="All Events" />
      <div className="mx-auto max-w-7xl px-4 py-4">
        <section className="overflow-hidden rounded-[28px] bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="px-6 py-6">
            <h1 className="text-2xl font-bold">All Event Records</h1>
            <p className="mt-1 text-sm text-white/85">
              This is the unified moderation view for pending, approved, rejected, and seed events.
            </p>
          </div>
        </section>

        <div className="mt-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-3">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveStatus(status)}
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
        </div>

        <div className="mt-4 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#0d9488] text-white">
                <tr>
                  <th className="px-5 py-4 font-semibold">Title</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Host</th>
                  <th className="px-5 py-4 font-semibold">Venue</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Time</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => {
                  const canEdit = isEventEditable(event.status);

                  return (
                    <tr key={event._id} className="border-t border-slate-100">
                      <td className="px-5 py-4 font-semibold text-slate-900">{event.title}</td>
                      <td className="px-5 py-4 text-slate-700">
                        {formatCategoryLabel(event.category)}
                      </td>
                      <td className="px-5 py-4 text-slate-700">{event.hostName}</td>
                      <td className="px-5 py-4 text-slate-700">{event.venueName}</td>
                      <td className="px-5 py-4 text-slate-700">{formatDate(event.date)}</td>
                      <td className="px-5 py-4 text-slate-700">
                        {formatTimeRange(event.startTime, event.endTime)}
                      </td>
                      <td className="px-5 py-4 text-slate-700">{formatPrice(event)}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs font-semibold text-nowrap ${getStatusClass(event.status)}`}
                        >
                          {event.status}
                        </span>
                      </td>
                      <td className="px-5 py-2">
                        <Button
                          type="button"
                          onClick={() => {
                            if (!canEdit) return;

                            navigate('/admin/events/edit', {
                              state: { editEvent: event, isEditMode: true },
                            });
                          }}
                          disabled={!canEdit}
                          className={`rounded-lg border px-4 py-1 ${
                            canEdit
                              ? 'border-[#0d9488] bg-white text-[#0d9488] hover:bg-[#f0fdfa]'
                              : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                          }`}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredEvents.length === 0 && (
            <div className="px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-slate-900">No events found</h2>
              <p className="mt-2 text-sm text-slate-500">
                There are no events in this status right now.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAllEventsPage;
