import Icon from '../../components/Icon/Icon';

const PastEventsSection = ({ events, formatDate, formatAttendees, formatTimeRange, compact }) => {
  return (
    <section
      className={`rounded-[10px] border border-slate-200 bg-[linear-gradient(180deg,#ecfeff_0%,#ffffff_45%,#f8fafc_100%)] shadow-sm ${
        compact ? 'px-5 py-7 md:px-7' : 'px-5 py-8 md:px-8'
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#0d9488]">
            Past Events
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
            Memories from our previous events
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Explore host details, turnout, event timings, full locations, and photo highlights from
            previous WorkLeisure experiences.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-2xl border border-[#0d9488]/15 bg-white px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium">
              Past Events
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{events.length}</p>
          </div>
          <div className="rounded-2xl border border-[#0d9488]/15 bg-white px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium">
              Total Joined
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {events.reduce((sum, event) => sum + event.joinedCount, 0)}+
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {events.map((event) => (
          <article
            key={event._id}
            className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
          >
            <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[360px]">
                <img
                  src={event.coverImage}
                  alt={event.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

                <div className="absolute left-0 right-0 top-0 flex items-start justify-between p-5">
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
                    {event.category}
                  </span>
                  <span className="rounded-full bg-[#0d9488] px-3 py-1 text-xs font-semibold text-white">
                    {formatAttendees(event.joinedCount)}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="flex flex-wrap items-center gap-3 text-sm text-white/85">
                    <span className="inline-flex items-center gap-2">
                      <Icon name="CalenderIcon" className="h-5 w-5" />
                      {formatDate(event.date)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Icon name="Clock" className="h-5 w-5" />
                      {formatTimeRange(event.startTime, event.endTime)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-2xl font-bold md:text-3xl">{event.title}</h3>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">
                    {event.highlights}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between p-5 md:p-6">
                <div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-primary font-medium">
                        Hosted By
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900">
                        {event.hostedBy}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{event.hostRole}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-primary font-medium">
                        People Joined
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900">
                        {event.joinedCount} attendees
                      </p>
                      <p className="mt-1 text-sm text-slate-500">Community turnout recorded</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 bg-[#f8fffe] p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-primary font-medium">
                      Venue
                    </p>
                    <div className="mt-2 flex items-start gap-0 text-slate-700 relative right-4">
                      <Icon name="MapPin" className=" h-10 w-10 shrink-0 text-[#0d9488]" />
                      <span className="mt-1.5">
                        {event.venueName}, {event.locality}, {event.city}
                      </span>
                    </div>
                    <p className="mt-0 text-sm leading-2 text-slate-500">{event.fullAddress}</p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-primary font-medium">
                      Event Summary
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{event.summary}</p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0d9488]" />
                      <h4 className="text-base font-bold text-slate-900">Key Highlights</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {event.keyMoments.map((item) => (
                        <span
                          key={`${event._id}-${item}`}
                          className="rounded-full border border-[#0d9488]/20 bg-[#f0fdfa] px-3 py-1 text-sm text-[#0f766e]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-lg font-bold text-slate-900">Event Photographs</h4>
                    <span className="text-sm text-slate-500">{event.photos.length} photos</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {event.photos.map((photo, index) => (
                      <div
                        key={`${event._id}-photo-${index + 1}`}
                        className="overflow-hidden rounded-2xl"
                      >
                        <img
                          src={photo}
                          alt={`${event.title} photograph ${index + 1}`}
                          className="h-28 w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default PastEventsSection;
