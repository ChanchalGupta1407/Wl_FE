import Button from '../../components/common/Button';
import { EVENT_CATEGORY_IMAGES, EVENT_DEFAULT_IMAGE } from './eventConstants';
import {
  formatCategoryLabel,
  formatCurrency,
  formatDate,
  formatTimeRange,
  getEventStatusLabel,
  getEventSchedule,
  formatPrice,
} from './eventPageUtils';

const statusClasses = {
  Approved: 'bg-emerald-100 text-emerald-700',
  Confirmed: 'bg-emerald-100 text-emerald-700',
  'Pending Approval': 'bg-amber-100 text-amber-700',
  Rejected: 'bg-red-100 text-red-700',
};

const EventPreviewCard = ({ event, onViewEvent, onJoinEvent }) => {
  const schedule = getEventSchedule(event);
  const isJoined = event.joinedStatus === 'Confirmed';
  const isFull = Number(event.remainingSeats || 0) <= 0;
  const statusLabel = isJoined ? 'Registered' : getEventStatusLabel(event);
  const statusClass = statusClasses[statusLabel] || 'bg-slate-100 text-slate-700';
  const seatProgress = event.capacity
    ? Math.min(((Number(event.capacity) - Number(event.remainingSeats || 0)) / Number(event.capacity)) * 100, 100)
    : 0;

  return (
    <article className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={event.image || EVENT_CATEGORY_IMAGES[Array.isArray(event.category) ? event.category[0] : event.category] || EVENT_DEFAULT_IMAGE}
          alt={event.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/15 to-transparent" />
        <div className="absolute left-4 top-4 rounded-full bg-[#0d9488] px-3 py-1 text-xs font-semibold border border-white text-white">
          {formatCategoryLabel(event.category)}
        </div>
        <div className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}>
          {statusLabel}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <h3 className="text-xl font-bold">{event.title}</h3>
          {event.tagline && <p className="mt-1 line-clamp-2 text-sm text-white/85">{event.tagline}</p>}
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Date</p>
            <p className="mt-1 font-semibold text-slate-900">{formatDate(schedule.date)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Time</p>
            <p className="mt-1 font-semibold text-slate-900">{formatTimeRange(schedule.startTime, schedule.endTime)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Venue</p>
            <p className="mt-1 font-semibold text-slate-900 truncate">{event.venueName || '-'}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([event.venueName, event.location?.fullAddress || event.venueAddress || event.location?.search, event.location?.city].filter(Boolean).join(', '))}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-0.5 mt-0.5"
            >
              View Maps &rarr;
            </a>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Price</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatPrice(event)}
            </p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>Seats remaining</span>
            <span>
              {event.remainingSeats}/{event.capacity}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-[#0d9488]" style={{ width: `${seatProgress}%` }} />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={() => onViewEvent?.(event)}
            className="flex-1 rounded-2xl border border-[#0d9488] bg-white text-[#0d9488] hover:bg-[#f0fdfa]"
          >
            View Details
          </Button>
          <Button
            disabled={isJoined || isFull}
            onClick={() => onJoinEvent?.(event)}
            className={`flex-1 rounded-2xl ${
              isJoined || isFull
                ? 'cursor-not-allowed bg-slate-300 text-white'
                : 'bg-[#0d9488] text-white hover:bg-[#0f766e]'
            }`}
          >
            {isJoined ? 'Registered' : isFull ? 'Event Full' : 'Register'}
          </Button>
        </div>
      </div>
    </article>
  );
};

export default EventPreviewCard;
