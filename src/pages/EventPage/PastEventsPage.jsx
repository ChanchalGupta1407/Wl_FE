import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../features/BookingOverview/ui/button';
import PastEventsSection from './PastEventsSection';
import { PAST_EVENTS } from './eventMockData';
import { formatAttendees, formatDate, formatTimeRange } from './eventPageUtils';
import Icon from '../../components/Icon/Icon';
import Pagination from '../../components/Pagination';

const EVENTS_PER_PAGE = 3;

const PastEventsPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);

  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * EVENTS_PER_PAGE;
    return PAST_EVENTS.slice(startIndex, startIndex + EVENTS_PER_PAGE);
  }, [currentPage]);

  return (
    <div className="mx-auto max-w-7xl px-2 mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg border border-[#0d9488]/20 bg-white px-5 py-2 text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
        >
          <Icon name="ArrrowLeftWhite" className="mr-2 h-6 w-6" />
          Back To Events
        </Button>
      </div>

      <section className="relative overflow-hidden rounded-[10px] bg-primary">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80"
            alt="Past events background"
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(2,6,23,0.92),rgba(1,23,42,0.72),rgba(13,148,136,0.32))]" />
        </div>

        <div className="relative px-6 py-12 text-white md:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
            WorkLeisure Archive
          </p>
          <h1 className="mt-2 max-w-4xl text-3xl font-bold leading-tight md:text-5xl">
            Past Events With Richer Details And Better Management
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-white/80 md:text-lg">
            This page keeps past events separate from the public listing so future event history is
            easier to browse, scale, and maintain.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">Past Events</p>
              <p className="mt-1 text-2xl font-bold text-white">{PAST_EVENTS.length}</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">Attendees</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {PAST_EVENTS.reduce((sum, event) => sum + event.joinedCount, 0)}+
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-0 py-7">
        <PastEventsSection
          events={paginatedEvents}
          formatDate={formatDate}
          formatAttendees={formatAttendees}
          formatTimeRange={formatTimeRange}
        />

        {PAST_EVENTS.length > EVENTS_PER_PAGE && (
          <div className="mt-8">
            <Pagination
              page={currentPage}
              totalCount={PAST_EVENTS.length}
              itemsPerPage={EVENTS_PER_PAGE}
              onPageChange={setCurrentPage}
              variant="workspace"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PastEventsPage;
