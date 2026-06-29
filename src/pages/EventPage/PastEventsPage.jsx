import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import PastEventsSection from './PastEventsSection';
import { useGetEventsQuery } from '../../store/services/eventApi';
import { getEventDateStatus, getEventSortTime } from './eventPageUtils';
import Icon from '../../components/Icon/Icon';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';

const EVENTS_PER_PAGE = 4;

const PastEventsPage = () => {
  const navigate = useNavigate();
  const globalSelectedCity = useSelector((state) => state?.workspaceFilter?.selectedCity || 'Jaipur');
  const { data: eventsResponse, isLoading, isError } = useGetEventsQuery({ limit: 1000, city: globalSelectedCity });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const pastEvents = useMemo(
    () =>
      (eventsResponse?.data || [])
        .filter((event) => getEventDateStatus(event) === 'past')
        .sort((left, right) => {
          const leftTime = getEventSortTime(left);
          const rightTime = getEventSortTime(right);
          return rightTime - leftTime;
        }),
    [eventsResponse],
  );

  const { page, observerTarget } = useInfiniteScroll({
    hasMore: (currPage) => currPage * EVENTS_PER_PAGE < pastEvents.length,
    isLoading: false, // Local processing is fast
  });

  const paginatedEvents = useMemo(() => {
    return pastEvents.slice(0, page * EVENTS_PER_PAGE);
  }, [page, pastEvents]);

  return (
    <div className="mx-auto max-w-7xl px-2 mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          onClick={() => navigate('/events', { replace: true })}
          className="rounded-lg border border-[#0d9488]/20 bg-[#0d9488] px-5 py-2 text-white shadow-sm"
        >
          <Icon name="ArrrowLeftWhite" className="mr-2 h-6 w-6" />
          Back To Events
        </Button>
      </div>

      <section className="relative overflow-hidden rounded-[10px] bg-[#0d9488]">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80"
            alt="Past events background"
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-[#0d9488]/40" />
        </div>

        <div className="relative px-6 py-12 text-white md:px-8">
          {/* <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
            WorkLeisure Archive
          </p> */}
          <h1 className="mt-2 max-w-4xl text-xl font-bold leading-tight md:text-5xl">
            Past Events With Richer Details And Better Management
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-white md:text-lg">
            This page keeps past events separate from the public listing so future event history is
            easier to browse, scale, and maintain.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-lg border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.2em] text-white">Past Events</p>
              <p className="mt-1 text-2xl font-bold text-white">{pastEvents.length}</p>
            </div>

            <div className="rounded-lg border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.2em] text-white">Total Attendees</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {pastEvents.reduce((sum, event) => sum + (event.capacity || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-0 py-7">
        {isLoading ? (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Loading past events...</h2>
          </div>
        ) : isError ? (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">Failed to load past events</h2>
            <p className="mt-2 text-sm text-slate-500">Please try again.</p>
          </div>
        ) : paginatedEvents.length > 0 ? (
          <>
            <PastEventsSection events={paginatedEvents} />
            
            {/* Infinite Scroll Trigger */}
            <div 
              ref={observerTarget} 
              className="h-20 flex items-center justify-center w-full"
            >
              {page * EVENTS_PER_PAGE < pastEvents.length && (
                <div className="animate-pulse text-slate-400 text-sm">Loading more events...</div>
              )}
              {page * EVENTS_PER_PAGE >= pastEvents.length && pastEvents.length > 0 && (
                <p className="text-slate-400 text-sm">You've reached the end of the archive</p>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold text-slate-900">No past events found</h2>
            <p className="mt-2 text-sm text-slate-500">
              Completed events will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PastEventsPage;
