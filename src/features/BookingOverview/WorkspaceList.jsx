import { Link } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { Button } from '../../features/BookingOverview/ui/button';
import { Card } from '../../features/BookingOverview/ui/card';
import TablePagination from '../../components/Pagination';
import StarRating from '../EntityManager/Feedback/StarRating';
import WorkspaceAvailability from './WorkspaceAvailability';
import { useGetPromoCodesByEntityQuery } from '../../store/services/promoCodeApi';
import { formatTo12Hour } from '../../utils/timeUtils';
import NEARBY_CONFIG from '../../config/nearbyConfig';

// Separate component for promo codes to allow each workspace to fetch its own
const WorkspacePromoCodes = ({ workspaceId, entityId }) => {
  const { data: promoData } = useGetPromoCodesByEntityQuery(
    { entityId: workspaceId },
    { skip: !workspaceId },
  );

  const promoCodes = promoData?.data || [];

  // Filter promos for this workspace's entity
  const promosFor = promoCodes.filter(
    (p) => p.entity_id === workspaceId || p.entity_id === entityId,
  );

  if (!promosFor.length) return null;

  const getDiscountText = (promo) => {
    let parts = [];
    if (promo.apply_to_fnb_orders) parts.push('F & B orders');
    if (promo.apply_to_bookings) parts.push('Bookings');
    if (parts.length === 0) return null;

    return `To get ${promo.discount_value}% instant discount on your ${parts.join(' and ')}`;
  };

  return (
    <div className="flex flex-wrap gap-2 mt-2 px-4 lg:px-0">
      {promosFor.map((p) => (
        <div
          key={p._id}
          className="bg-yellow-50 border border-yellow-200 text-sm px-3 py-2 rounded-md flex flex-col"
        >
          {getDiscountText(p) && (
            <span className="text-xs text-gray-700">{getDiscountText(p)}</span>
          )}

          <a
            href="https://workleisure.in/register"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-blue-600 underline mt-1 w-fit"
          >
            register now
          </a>
        </div>
      ))}
    </div>
  );
};

const WorkspaceList = ({
  filteredWorkspaces = [],
  entitiesData,
  page,
  itemPerPage,
  setPage,
  selectedDate,
  selectedFrom,
  selectedTo,
  filters,
}) => {
  // Use filteredWorkspaces directly, trusting the API response
  const workspacesToDisplay = filteredWorkspaces;

  const hasResults = workspacesToDisplay.length > 0;

  const openGoogleMapsByCoords = (lat, lng) => {
    if (!lat || !lng) return;

    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const getTodayAvailability = (weeklyAvailability) => {
    if (!weeklyAvailability) return null;

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    // e.g. "Monday"

    return weeklyAvailability[today] || null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Results grid - keep a consistent min height when there are no results to avoid layout jump */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 ${!hasResults ? 'min-h-[40vh] place-items-center' : ''}`}
      >
        {hasResults ? (
          workspacesToDisplay.map((workspace) => {
            const averageRating = workspace.mockReview?.rating || 5;
            const reviewCount = workspace.mockReview?.totalReviews || 0;

            const tables = Array.isArray(workspace.tables) ? workspace.tables : [];

            const totalSeats = tables.reduce((sum, table) => sum + Number(table.occupancy || 0), 0);
            // Prefer labeled fields from API; fall back to GeoJSON coordinates[lng, lat]
            const lat = workspace?.latitude ?? workspace?.location?.coordinates?.[1];
            const lng = workspace?.longitude ?? workspace?.location?.coordinates?.[0];

            const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
            const todayHours = getTodayAvailability(workspace.weeklyAvailability);

            return (
              <Card
                key={workspace._id}
                className="flex flex-col lg:flex-row gap-6 items-stretch shadow-md border rounded-xl overflow-hidden h-auto lg:h-[340px] xl:h-[290px]"
              >
                <div className="w-full h-48 lg:w-48 lg:h-auto lg:min-w-[192px] overflow-hidden shrink-0">
                  {workspace.images?.[0] ? (
                    <img
                      src={workspace.images[0]}
                      alt={workspace.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Icon name="ImageGallery" className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col flex-1 min-w-0 h-full relative">
                  {/* Title + Rating */}
                  <div className="flex items-center justify-between pt-3 px-4 lg:px-0 min-h-[36px]">
                    <h2
                      title={workspace.name}
                      className="font-bold text-base border-b-2 pb-1 border-primary truncate cursor-pointer"
                    >
                      {workspace.name}
                    </h2>

                    <div className="flex items-center gap-1 mr-4 text-sm whitespace-nowrap min-w-[90px] justify-end">
                      {averageRating > 0 ? (
                        <>
                          <StarRating rating={averageRating} size={16} />
                          {reviewCount > 0 && <span className="text-gray">({reviewCount})</span>}
                        </>
                      ) : (
                        <span className="italic text-gray-700 text-sm">No Rating</span>
                      )}
                    </div>
                  </div>

                  {/* Promo codes for this workspace - each workspace fetches its own */}
                  <WorkspacePromoCodes workspaceId={workspace._id} entityId={workspace.entity_id} />

                  {/* Address */}
                  <div className="flex items-center text-gray gap-2 text-sm lg:relative lg:right-4 top-0">
                    <Icon name="MapPin" className="w-12 h-12 mr-1" />

                    <span className="truncate max-w-[420px] xl:max-w-[520px]">
                      {workspace.address?.formattedAddress || 'Location not specified'}
                    </span>

                    {hasCoords && workspace?.address?.formattedAddress && (
                      <Link
                        onClick={() => openGoogleMapsByCoords(lat, lng)}
                        className="text-xs text-primary underline whitespace-nowrap"
                      >
                        Get Directions
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center text-gray text-sm ml-2 lg:relative lg:right-4 top-0">
                    <Icon name="Clock" className="w-8 h-8 mr-5" />

                    {todayHours ? (
                      todayHours.status === 'Closed' ? (
                        <span className="text-danger font-semibold">Closed Today</span>
                      ) : (
                        <span className="text-teal-primary font-semibold">
                          Today: {formatTo12Hour(todayHours.open)} -{' '}
                          {formatTo12Hour(todayHours.close)}
                        </span>
                      )
                    ) : (
                      <span className="text-gray-500 italic">Hours not available</span>
                    )}
                  </div>

                  {/*(REAL, date/time based) */}
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray ml-1 lg:relative lg:right-4">
                    <div className="flex items-center">
                      <Icon name="UserGroup" className="w-12 h-12 mr-2" />

                      <WorkspaceAvailability
                        entityId={workspace._id}
                        totalSeats={totalSeats}
                        selectedDate={selectedDate}
                        selectedFrom={selectedFrom}
                        selectedTo={selectedTo}
                      />
                    </div>

                    {workspace.isOpenNow && (
                      <div className="flex items-center text-success text-xs font-semibold">
                        <Icon name="Clock" className="w-3 h-3 mr-1" /> Open Now
                      </div>
                    )}
                  </div>

                  {/* Price */}
                  {workspace.pricePerHour > 0 ? (
                    <div className="flex items-center text-lg font-bold text-teal-primary mt-1 relative left-1.5 lg:relative lg:-left-2">
                      <Icon name="Rupee" className="w-10 h-10 mr-1 ml-0.5" />
                      <span className="mr-2 text-sm font-normal ml-2">Starts from</span>
                      {workspace.pricePerHour.toLocaleString('en-IN')}/hr
                    </div>
                  ) : (
                    <span className="flex items-center md:text-lg md:font-bold text-teal-primary mb-4 relative left-5 lg:relative lg:left-2">
                      Price on request
                    </span>
                  )}

                  <div className="mt-4 px-4 mb-4 lg:mt-0 lg:px-0 lg:-mb-0.5 lg:absolute lg:bottom-2 lg:right-4">
                    <Link to={`/workspace/${workspace._id}`} className="block w-full lg:w-auto">
                      <Button size="sm" className="shadow-md w-full lg:w-28">
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full text-center">
            <div className="text-gray text-xl mb-2">No workspaces found</div>
            {filters?.nearby ? (
              <p className="text-gray">
                No workspaces found within {NEARBY_CONFIG.DEFAULT_RADIUS_KM}km of your location.
              </p>
            ) : (
              <p className="text-gray">Try adjusting your filters or search terms</p>
            )}
          </div>
        )}
      </div>

      {entitiesData?.pagination && entitiesData.pagination.total > 0 && (
        <div className="mt-8 flex justify-center">
          <TablePagination
            page={page}
            totalCount={entitiesData.pagination.total}
            itemsPerPage={itemPerPage}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};

export default WorkspaceList;
