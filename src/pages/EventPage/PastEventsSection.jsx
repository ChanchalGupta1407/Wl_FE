import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventSchedule,
} from './eventPageUtils';

const PastEventsSection = ({ events, compact }) => {
  return (
    <section
      className={`rounded-[10px] border border-slate-200 bg-[linear-gradient(180deg,#ecfeff_0%,#ffffff_45%,#f8fafc_100%)] shadow-sm ${
        compact ? 'px-4 py-6 sm:px-5 sm:py-7 md:px-7' : 'px-4 py-7 sm:px-5 sm:py-8 md:px-8'
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#0d9488]">
            Past Events
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
            Real event archive
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Browse completed events using live event data instead of placeholder archive content.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-lg border border-[#0d9488]/15 bg-white px-3 py-2 sm:px-4 sm:py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
              Past Events
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{events.length}</p>
          </div>
          <div className="rounded-lg border border-[#0d9488]/15 bg-white px-3 py-2 sm:px-4 sm:py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
              Total Registrations
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              {events.reduce((sum, event) => sum + (event.attendees?.length || 0), 0)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {events.map((event) => {
          const schedule = getEventSchedule(event);
          const eventImages =
            Array.isArray(event.images) && event.images.length > 0
              ? event.images.filter(Boolean)
              : event.image
                ? [event.image]
                : [];

          return (
            <article
              key={event._id}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
            >
              <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="relative min-h-[240px] sm:min-h-[320px]">
                  <img
                    src={eventImages[0] || event.image}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
                      {formatCategoryLabel(event.category)}
                    </span>
                    <h3 className="mt-3 text-2xl font-bold md:text-3xl">{event.title}</h3>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">
                      {event.tagline || event.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 md:p-6">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 p-3 sm:p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                        Date
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900">
                        {formatDate(schedule.date)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatTimeRange(schedule.startTime, schedule.endTime)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 sm:p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                        Host
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900">
                        {event.hostName || '-'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{formatPrice(event)}</p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-[#f8fffe] p-3 sm:p-4">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#0d9488]">
                      Venue
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">{event.venueName || '-'}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {event.location?.fullAddress || event.venueAddress || '-'}
                    </p>
                  </div>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                      Event Summary
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {event.description || 'No summary available.'}
                    </p>
                  </div>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                      Attendance
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {event.attendees?.length || 0} registrations recorded
                    </p>
                    <p className="mt-1 text-sm text-slate-500">Status: {event.status || 'Approved'}</p>
                  </div>

                  {eventImages.length > 1 && (
                    <div className="mt-3">
                      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h4 className="text-lg font-bold text-slate-900">Event Images</h4>
                        <span className="text-sm text-slate-500">{eventImages.length} photos</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {eventImages.map((photo, index) => (
                          <div
                            key={`${event._id}-photo-${index + 1}`}
                            className="overflow-hidden rounded-lg"
                          >
                            <img
                              src={photo}
                              alt={`${event.title} photograph ${index + 1}`}
                              className="h-24 w-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default PastEventsSection;
