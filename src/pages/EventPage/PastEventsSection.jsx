import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  formatCategoryLabel,
  formatDate,
  formatPrice,
  formatTimeRange,
  getEventSchedule,
} from './eventPageUtils';
import { EVENT_CATEGORY_IMAGES, EVENT_DEFAULT_IMAGE } from './eventConstants';

const PastEventsSection = ({ events, compact }) => {
  const navigate = useNavigate();
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [highlightModal, setHighlightModal] = useState({
    open: false,
    highlights: [],
    index: 0,
    title: '',
  });

  return (
    <>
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
                Total Attendees
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                {events.reduce((sum, event) => sum + (event.capacity || 0), 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-8">
          {events.map((event) => {
            const schedule = getEventSchedule(event);
            const hasHighlights = Array.isArray(event.highlights) && event.highlights.length > 0;
            const eventImages =
              Array.isArray(event.images) && event.images.length > 0
                ? event.images.filter(Boolean)
                : event.image
                  ? [event.image]
                  : [];
            const highlights = hasHighlights ? event.highlights.filter(Boolean) : [];

            return (
              <article
                key={event._id}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
              >
                <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                  <div 
                    className="group relative min-h-[280px] cursor-pointer overflow-hidden sm:min-h-[360px] lg:min-h-[420px]"
                    onClick={() => navigate(`/events/${event._id}`, { state: { from: '/events/past' } })}
                  >
                    <img
                      src={eventImages[0] || EVENT_CATEGORY_IMAGES[Array.isArray(event.category) ? event.category[0] : event.category] || EVENT_DEFAULT_IMAGE}
                      alt={event.title}
                      className="absolute inset-0 h-full w-full object-cover object-center grayscale-[40%] transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

                    <div className="absolute left-0 top-0 w-full flex items-center justify-between bg-slate-900/80 px-4 py-2 backdrop-blur-sm">
                      <span className="text-xs font-semibold tracking-widest text-white">
                        PAST EVENT
                      </span>
                      <span className="text-xs text-white/80 group-hover:text-white flex items-center gap-1 transition-colors">
                        View Details →
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800">
                        {formatCategoryLabel(event.category)}
                      </span>
                      <h3 className="mt-3 text-2xl font-bold md:text-3xl group-hover:text-teal-200 transition-colors">
                        {event.title}
                      </h3>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-white line-clamp-2">
                        {event.tagline || event.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 md:p-6">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4">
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
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                          Host
                        </p>
                        <p className="mt-2 text-base font-semibold text-slate-900 truncate">
                          {event.hostName || '-'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                        Price
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900">
                        {formatPrice(event)}
                      </p>
                    </div>

                    <div className="mt-3 rounded-lg border border-slate-200 bg-[#f8fffe] p-3 sm:p-4">
                      <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#0d9488]">
                        Venue
                      </p>
                      <p className="mt-2 font-semibold text-slate-900">{event.venueName || '-'}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        {event.location?.fullAddress || event.venueAddress || [event.location?.city, event.location?.state].filter(Boolean).join(', ') || '-'}
                      </p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([event.venueName, event.location?.fullAddress || event.venueAddress || event.location?.search, event.location?.city].filter(Boolean).join(', '))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1 mt-2"
                      >
                        View on Google Maps &rarr;
                      </a>
                    </div>

                    {/* <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                        Event Summary
                      </p>
                      <p className="mt-2 text-sm leading-7 text-slate-600 whitespace-pre-line">
                        {event.description || 'No summary available.'}
                      </p>
                    </div> */}

                    {/* <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d9488]">
                      Event Capacity
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {event.capacity} total seats
                    </p>
                    <p className="mt-1 text-sm text-slate-500">Status: {event.status || 'Approved'}</p>
                  </div> */}

                    {eventImages.length > 1 && (
                      <div className="mt-3">
                        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <h4 className="text-lg font-bold text-slate-900">Event Images</h4>
                          <span className="text-sm text-slate-500">
                            {eventImages.length} photos
                          </span>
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
                                className="aspect-[4/3] w-full object-cover object-center"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {highlights.length > 0 && (
                      <div className="mt-3">
                        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <span className="inline-block h-2 w-2 rounded-full bg-[#0d9488]"></span>
                            Event Highlights
                          </h4>
                          <span className="text-sm text-slate-500">{highlights.length} photos</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {highlights.map((photo, index) => (
                            <div
                              key={`${event._id}-highlight-${index + 1}`}
                              className="overflow-hidden rounded-lg ring-1 ring-[#0d9488]/20 cursor-pointer"
                              onClick={() => setLightboxSrc(photo)}
                            >
                              <img
                                src={photo}
                                alt={`${event.title} highlight ${index + 1}`}
                                className="aspect-[4/3] w-full object-cover object-center transition-transform duration-300 hover:scale-105"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-1 pt-3 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${event._id}`, { state: { from: '/events/past' } })}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0f766e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]/50"
                      >
                        <span>View Past Event Details</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxSrc && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm cursor-pointer"
          onClick={() => setLightboxSrc(null)}
        >
          <div  className="relative max-w-4xl w-full mx-4 cursor-pointer" onClick={(e) => e.stopPropagation()}>
            <button
              className="absolute -top-8 right-2 text-[#0d9488] text-lg  p-1  font-medium"
              onClick={() => setLightboxSrc(null)}
            >
              ✕
            </button>
            <img
              src={lightboxSrc}
              alt="Highlight"
              className="w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Highlights Gallery Modal */}
      {highlightModal.open && (
        <div 
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-4 cursor-pointer"
          onClick={() => setHighlightModal({ open: false, highlights: [], index: 0, title: '' })}
        >
          <div 
            className="relative w-full max-w-4xl flex flex-col gap-4 cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#2dd4bf]">
                  Event Highlights
                </p>
                <h3 className="text-lg font-bold text-white">{highlightModal.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-white/60">
                  {highlightModal.index + 1} / {highlightModal.highlights.length}
                </span>
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
                  onClick={() =>
                    setHighlightModal({ open: false, highlights: [], index: 0, title: '' })
                  }
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Main image with prev/next */}
            <div className="relative flex items-center justify-center">
              {highlightModal.highlights.length > 1 && (
                <button
                  className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition text-lg"
                  onClick={() =>
                    setHighlightModal((m) => ({
                      ...m,
                      index: (m.index - 1 + m.highlights.length) % m.highlights.length,
                    }))
                  }
                >
                  ‹
                </button>
              )}
              <img
                src={highlightModal.highlights[highlightModal.index]}
                alt={`Highlight ${highlightModal.index + 1}`}
                className="max-h-[60vh] w-full object-contain rounded-xl shadow-2xl"
              />
              {highlightModal.highlights.length > 1 && (
                <button
                  className="absolute right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition text-lg"
                  onClick={() =>
                    setHighlightModal((m) => ({ ...m, index: (m.index + 1) % m.highlights.length }))
                  }
                >
                  ›
                </button>
              )}
            </div>

            {/* Thumbnail strip */}
            {highlightModal.highlights.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-1 justify-center">
                {highlightModal.highlights.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setHighlightModal((m) => ({ ...m, index: i }))}
                    className={`h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      i === highlightModal.index
                        ? 'border-[#0d9488] scale-105'
                        : 'border-white/20 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="thumb" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default PastEventsSection;
