import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../AdminPortalHeader';
import { Button } from '../../features/BookingOverview/ui/button';
import {
  getStoredEvents,
  initializeEventStore,
  reviewEvent,
} from '../../pages/EventPage/eventStore';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
} from '../../pages/EventPage/eventPageUtils';

const AdminEventApprovalPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [notesById, setNotesById] = useState({});

  const loadEvents = () => {
    const nextEvents = getStoredEvents();
    setEvents(nextEvents);
    setNotesById(
      Object.fromEntries(nextEvents.map((event) => [event._id, event.internalNotes || ''])),
    );
  };

  useEffect(() => {
    initializeEventStore();
    loadEvents();
  }, []);

  const pendingEvents = useMemo(() => {
    const baseEvents = events.filter((event) => event.status === 'Pending Approval');
    if (selectedCategory === 'All') return baseEvents;
    return baseEvents.filter((event) => event.category.includes(selectedCategory));
  }, [events, selectedCategory]);

  const categories = useMemo(
    () => ['All', ...new Set(events.flatMap((event) => event.category || []).filter(Boolean))],
    [events],
  );

  const handleReview = (eventId, status) => {
    reviewEvent(eventId, {
      status,
      internalNotes: notesById[eventId] || '',
    });
    loadEvents();
  };

  return (
    <div>
      <AdminPortalHeader title="Event Approvals" />
      <div className="mx-auto max-w-7xl px-4 py-4">
        <section className="overflow-hidden rounded-[28px] bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="flex flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Pending Event Approvals</h1>
              <p className="mt-1 text-sm text-white/85">
                Review host submissions, update notes, and control when events become public.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white text-primary px-5 py-1.5 text-center flex justify-between gap-3 items-center">
                <p className="text-xs font-medium tracking-[0.16em] ">Pending</p>
                <p className="mt-0 text-2xl font-bold">{pendingEvents.length}</p>
              </div>
              <Button
                type="button"
                onClick={() => navigate('/admin/all-events')}
                className="rounded-2xl !bg-white px-5 py-3 font-semibold !text-[#0d9488] hover:bg-slate-100"
              >
                View All Events
              </Button>
            </div>
          </div>
        </section>

        <div className="mt-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Filter by category</span>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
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
            {pendingEvents.map((event) => (
              <article
                key={event._id}
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                      {formatCategoryLabel(event.category)}
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-900">{event.title}</h2>
                    <p className="mt-2 text-sm text-slate-500">{event.tagline}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    Pending Approval
                  </span>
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
                    <p className="mt-1 text-slate-700">{event.description}</p>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Internal notes
                  </label>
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
                    placeholder="Add moderator notes for approval or rejection"
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    onClick={() =>
                      navigate('/admin/events/edit', {
                        state: { editEvent: event, isEditMode: true },
                      })
                    }
                    className="rounded-2xl border border-[#0d9488] bg-white px-5 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    onClick={() => handleReview(event._id, 'Approved')}
                    className="rounded-2xl bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
                  >
                    Approve
                  </Button>
                  <Button
                    type="button"
                    onClick={() => handleReview(event._id, 'Rejected')}
                    className="rounded-2xl border border-red-200 bg-white px-5 py-2 text-red-600 hover:bg-red-50"
                  >
                    Reject
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">No pending events</h2>
            <p className="mt-2 text-sm text-slate-500">
              Every submitted event has already been reviewed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEventApprovalPage;
