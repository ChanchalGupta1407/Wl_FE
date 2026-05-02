import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../features/BookingOverview/ui/button';
import { useGetEventsQuery } from '../../store/services/eventApi';
import EventPreviewCard from './EventPreviewCard';

const WorkspaceEventsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const workspace = location.state?.workspace;
  const { data: workspaceEventsResponse } = useGetEventsQuery(
    { venueId: workspace?._id, limit: 1000 },
    { skip: !workspace?._id },
  );
  const events = workspaceEventsResponse?.data || [];
  const canHostEvent = workspace?.allowEventHosting !== false;
  const backTarget = workspace?._id ? `/workspace/${workspace._id}` : '/workspace';
  const backState = workspace?._id ? { workspace } : undefined;

  const handleHostEventClick = () => {
    if (!canHostEvent) {
      return;
    }

    if (workspace?._id) {
      window.location.href = `/events/create?workspaceId=${workspace._id}`;
    } else {
      window.location.href = '/events/create';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      <div className="mx-auto max-w-7xl px-1">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() =>
              navigate(backTarget, {
                replace: true,
                ...(backState ? { state: backState } : {}),
              })
            }
            className="rounded-2xl border border-[#0d9488]/20 bg-white px-5 py-2 !text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
          >
            Back
          </Button>
        </div>

        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm">
          <div className="bg-[#0d9488] px-6 py-8 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
                  Venue Event Directory
                </p>
                <h1 className="mt-2 md:text-3xl text-xl font-bold">
                  {workspace?.name?.trim() ? workspace.name : 'Workspace'} Events
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-white/85">
                  Browse the same approved event inventory shown on the venue page, now expanded into a
                  full list for easier discovery.
                </p>
              </div>
              {canHostEvent && (
                <Button
                  type="button"
                  onClick={handleHostEventClick}
                  className="rounded-lg bg-white px-4 py-2 !text-[#0d9488] font-semibold text-sm hover:bg-slate-100"
                >
                  + Host an Event
                </Button>
              )}
            </div>
          </div>

          <div className="p-6">
            {events.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {events.map((event) => (
                  <EventPreviewCard
                    key={event._id || event.title}
                    event={event}
                    onViewEvent={(selectedEvent) =>
                      navigate(`/events/${selectedEvent._id}`, {
                        state: {
                          eventType: 'public',
                          eventId: selectedEvent._id,
                        },
                      })
                    }
                    onJoinEvent={(selectedEvent) =>
                      navigate(`/events/${selectedEvent._id}`, {
                        state: {
                          eventType: 'public',
                          action: 'join',
                          eventId: selectedEvent._id,
                        },
                      })
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[28px] border border-dashed border-slate-300 bg-[#f8fffe] px-6 py-12 text-center">
                <h2 className="text-xl font-bold text-slate-900">No approved events right now</h2>
                <p className="mt-2 text-sm text-slate-500">
                  This venue does not have any public upcoming events yet.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default WorkspaceEventsPage;
