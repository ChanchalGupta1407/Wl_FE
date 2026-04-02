import { useMemo, useState } from 'react';
import Button from '../../components/common/Button';
import EventPreviewCard from './EventPreviewCard';
import { getEventDateStatus } from './eventPageUtils';

const UpcomingEventsSection = ({
  events = [],
  canHostEvent = true,
  onHostEvent,
  onViewEvent,
  onJoinEvent,
  onViewAllEvents,
  title = 'Upcoming Events',
}) => {
  const [showAll, setShowAll] = useState(false);

  const approvedEvents = useMemo(
    () =>
      events.filter((event) => {
        const eventStatus = getEventDateStatus(event.date, event.startTime, event.endTime);
        return (
          (event.status || 'Pending Approval') === 'Approved' &&
          Number(event.remainingSeats ?? event.capacity ?? 0) >= 0 &&
          eventStatus !== 'past'
        );
      }),
    [events],
  );

  const visibleEvents = showAll ? approvedEvents : approvedEvents.slice(0, 2);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white px-6 py-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#0d9488]">
            Venue Events
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Approved events for this partner venue appear here and stay aligned with the same event
            data used in booking, admin review, and attendee flows.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 relative bottom-9">
          {/* {approvedEvents.length > 2 && (
            <Button
              type="button"
              onClick={onViewAllEvents}
              className="rounded-lg bg-[#0d9488] px-5 py-1.5 text-white hover:bg-[#0f766e] text-nowrap"
            >
              View All Events
            </Button>
          )} */}
          {canHostEvent && (
            <Button
              type="button"
              onClick={onHostEvent}
              className="rounded-lg bg-[#0d9488] px-5 py-1.5 text-white hover:bg-[#0f766e] text-nowrap"
            >
              Host an Event
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6">
        {approvedEvents.length > 0 ? (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              {visibleEvents.map((event) => (
                <EventPreviewCard
                  key={event._id || event.title}
                  event={event}
                  onViewEvent={onViewEvent}
                  onJoinEvent={onJoinEvent}
                />
              ))}
            </div>

            {approvedEvents.length > 2 && (
              <div className="mt-6 flex justify-center">
                <Button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="rounded-2xl border border-[#0d9488]/20 bg-white px-5 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
                >
                  {showAll ? 'Show Less' : 'Load More'}
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-[#f8fffe] px-6 py-12 text-center">
            <h3 className="text-xl font-bold text-slate-900">No approved events yet</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
              Once WorkLeisure admin approves an event, it will appear here for the community to
              discover and register.
            </p>
            {canHostEvent && (
              <Button
                type="button"
                onClick={onHostEvent}
                className="mt-5 rounded-lg bg-[#0d9488] px-6 py-1.5 text-white hover:bg-[#0f766e]"
              >
                Create First Event
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default UpcomingEventsSection;
