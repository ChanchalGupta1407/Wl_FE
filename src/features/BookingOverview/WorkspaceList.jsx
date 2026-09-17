import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Icon from '../../components/Icon/Icon';
import { Button } from '../../features/BookingOverview/ui/button';
import TablePagination from '../../components/Pagination';
import StarRating from '../EntityManager/Feedback/StarRating';
import WorkspaceAvailability from './WorkspaceAvailability';
import { useGetPromoCodesByEntityQuery } from '../../store/services/promoCodeApi';
import { useGetWishlistIdsQuery, useToggleWishlistMutation } from '../../store/services/userApi';
import { useGetWorkspaceCategoriesQuery } from '../../store/services/bookingApi';
import NEARBY_CONFIG from '../../config/nearbyConfig';
import { PromoCodeBadge } from '../../components/common/promo';

// Separate component for promo codes to allow each workspace to fetch its own (now uses bulk data)
const WorkspacePromoCodes = ({ workspaceId, entityId, allPromoCodes = [] }) => {
  const promosFor = allPromoCodes.filter((p) => {
    const isExpired = (p.valid_until || p.validUntil) 
      ? new Date(p.valid_until || p.validUntil) < new Date() 
      : false;
    const matchesEntity = !p.is_global && (p.entity_id?._id === workspaceId || p.entity_id === workspaceId || 
                          (entityId && (p.entity_id?._id === entityId || p.entity_id === entityId)));
    return matchesEntity && !isExpired;
  });

  if (!promosFor.length) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-1.5 px-3">
      {promosFor.slice(0, 2).map((p) => (
        <PromoCodeBadge
          key={p._id || p.id}
          code={p.code}
          discountType={p.discount_type}
          discountValue={p.discount_value}
          freeHoursValue={p.free_hours_value}
          applyTo={{ bookings: p.apply_to_bookings, fnb: p.apply_to_fnb_orders }}
          size="sm"
        />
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
  allPromoCodes = [],
  infiniteScroll = false,
  onClearFilters,
}) => {
  const workspacesToDisplay = filteredWorkspaces;
  const hasResults = workspacesToDisplay.length > 0;
  const navigate = useNavigate();
  const { data: workspaceCategories = [] } = useGetWorkspaceCategoriesQuery();
  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const { data: wishlistIds = [] } = useGetWishlistIdsQuery(undefined, { skip: !isAuthenticated });
  const [toggleWishlist] = useToggleWishlistMutation();

  const handleToggleWishlist = (e, entityId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    toggleWishlist(entityId);
  };

  const hasActiveFilters = Boolean(
    filters?.workspaceCategory ||
      filters?.spaceType ||
      (filters?.amenities?.length > 0) ||
      filters?.openNow ||
      filters?.nearby ||
      filters?.selectedDate,
  );

  const selectedCategoryLabel = workspaceCategories.find(
    (c) => c.id === filters?.workspaceCategory,
  )?.label;

  const getEmptyState = () => {
    const cityName = filters?.selectedCity || 'this area';

    if (filters?.nearby) {
      return {
        title: 'No nearby workspaces',
        message: `No workspaces are available within ${NEARBY_CONFIG.DEFAULT_RADIUS_KM} km of your location. Try turning off Nearby or expanding your search.`,
      };
    }

    if (filters?.workspaceCategory) {
      return {
        title: `No ${selectedCategoryLabel || 'matching'} workspaces`,
        message: `There are no ${selectedCategoryLabel || filters.workspaceCategory} workspaces in ${cityName} right now. Try another category or view all workspaces.`,
      };
    }

    if (hasActiveFilters) {
      return {
        title: 'No workspaces found',
        message: 'No workspaces match your current filters. Try adjusting or clearing them.',
      };
    }

    return {
      title: 'No workspaces available',
      message: `We don't have workspaces listed in ${cityName} yet. Please check back soon or try another city.`,
    };
  };

  const emptyState = getEmptyState();

  return (
    <div className="max-w-7xl mx-auto px-4 py-2">
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 ${!hasResults ? 'min-h-[40vh] place-items-center' : ''
          }`}
      >
        {hasResults ? (
          workspacesToDisplay.map((workspace) => {
            const averageRating = workspace.mockReview?.rating || 5;
            const reviewCount = workspace.mockReview?.totalReviews || 0;

            const tables = Array.isArray(workspace.tables) ? workspace.tables : [];
            const totalSeats =
              workspace.totalSeats ||
              tables.reduce((sum, table) => sum + Number(table.occupancy || 0), 0);
            const totalAvailableSeats = workspace.totalAvailableSeats || 0;

            const amenities = Array.isArray(workspace.amenities) ? workspace.amenities : [];
            const displayAmenities = amenities.slice(0, 3);

            // Coordinates for Get Directions
            const lat = workspace?.latitude ?? workspace?.location?.coordinates?.[1];
            const lng = workspace?.longitude ?? workspace?.location?.coordinates?.[0];
            const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

            return (
              <div
                key={workspace._id}
                className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full isolate"
              >
                {/* ───────── Image Section ───────── */}

                <div className="relative w-full h-[210px] overflow-hidden rounded-t-2xl">
                  {workspace.optimizedImages?.[0] || workspace.images?.[0] ? (
                    <Link to={`/workspace/${workspace._id}`}>
                      <img
                        src={workspace.optimizedImages?.[0] || workspace.images[0]}
                        alt={workspace.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 rounded-t-2xl"
                      />
                    </Link>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-50">
                      <Icon name="ImageGallery" className="w-16 h-16 text-gray-300" />
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent"></div>

                  {/* Wishlist */}

                  <button
                    onClick={(e) => handleToggleWishlist(e, workspace._id)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill={wishlistIds.includes(workspace._id) ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className={`w-5 h-5 ${wishlistIds.includes(workspace._id)
                        ? 'text-red-500'
                        : 'text-gray-500 hover:text-red-400'
                        }`}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                      />
                    </svg>
                  </button>

                  {/* Open Now badge */}
                  {workspace.isOpenNow && (
                    <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                      Open Now
                    </span>
                  )}
                  {workspace.workspaceCategoryLabel && (
                    <span
                      className={`absolute bottom-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm ${
                        workspace.workspaceCategory === 'vip'
                          ? 'bg-amber-500 text-white'
                          : workspace.workspaceCategory === 'premium'
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-600 text-white'
                      }`}
                    >
                      {workspace.workspaceCategoryLabel}
                    </span>
                  )}
                </div>

                {/* ───────── Info Section ───────── */}

                <div className="flex flex-col flex-1 py-2">
                  {/* Name */}

                  <Link to={`/workspace/${workspace._id}`} className="group/title px-3">
                    <h2 className="font-semibold text-gray-900 text-[16px] leading-snug line-clamp-1 group-hover/title:text-[#0d9488] transition-colors">
                      {workspace.name}
                    </h2>
                  </Link>

                  {/* Location */}

                  <div className="flex items-start gap-1.5 mt-1 text-gray-500 text-[13px] px-3">
                    <Icon name="MapPin" className="w-10 h-10 relative bottom-2 right-3 " />
                    <span className="truncate relative right-3">
                      {workspace.address?.formattedAddress || 'Location not specified'}
                    </span>
                    {hasCoords && workspace?.address?.formattedAddress && (
                      <a
                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#0d9488] underline whitespace-nowrap shrink-0"
                      >
                        Get Directions
                      </a>
                    )}
                  </div>

                  {/* Rating */}

                  <div className="flex items-center gap-2 mt-0 px-3.5 relative bottom-3">
                    <StarRating rating={averageRating} size={14} />

                    <span className="font-semibold text-sm text-gray-900">
                      {averageRating.toFixed(1)}
                    </span>

                    {reviewCount > 0 && (
                      <span className="text-gray-400 text-xs">({reviewCount} reviews)</span>
                    )}
                  </div>

                  {/* Amenity Tags */}
                  {displayAmenities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-0 px-3">
                      {displayAmenities.map((amenity, idx) => {
                        // Listing API nests data as amenity.amenity.{value,icon}, detail API flattens it
                        const resolved = amenity?.amenity || amenity;

                        const name = resolved?.value || resolved?.name || `Amenity ${idx + 1}`;

                        const iconName = resolved?.icon;

                        return (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full"
                          >
                            {iconName && <Icon name={iconName} className="w-8 h-8" />}
                            {name}
                          </span>
                        );
                      })}
                      {amenities.length > 3 && (
                        <span className="text-xs text-gray-400 flex items-center px-1">
                          +{amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Promo */}

                  <WorkspacePromoCodes workspaceId={workspace._id} entityId={workspace.entity_id} allPromoCodes={allPromoCodes} />

                  {/* Spacer */}
                  {/* <div className="flex-1 min-h-[8px]" /> */}

                  {/* ───────── Footer ───────── */}
                  <div className="mt-auto pt-1 border-t border-gray-100 px-3">
                    {/* Top Row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600 min-w-0">
                        <Icon name="UserGroup" className="w-8 h-8 shrink-0" />

                        <WorkspaceAvailability
                          entityId={workspace._id}
                          totalSeats={totalSeats}
                          totalAvailableSeats={totalAvailableSeats}
                          selectedDate={selectedDate}
                          selectedFrom={selectedFrom}
                          selectedTo={selectedTo}
                        />
                      </div>

                      <div className="text-right shrink-0">
                        {Number(workspace.pricePerHour) === 0 ? (
                          <div className="text-[#0d9488] font-bold text-lg leading-tight">
                            Free
                          </div>
                        ) : Number(workspace.pricePerHour) > 0 ? (
                          <>
                            <div className="text-[#0d9488] font-bold text-lg leading-tight">
                              ₹{Number(workspace.pricePerHour).toLocaleString('en-IN')}
                              <span className="text-xs font-normal text-gray-500">/hr</span>
                            </div>
                            <div className="text-[11px] text-gray-400">Starting price</div>
                          </>
                        ) : (
                          <span className="text-xs text-gray-500 italic">Price on request</span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="mt-1 grid grid-cols-2 gap-2">
                      <Button
                        size="card"
                        variant="outline"
                        className="flex-1 border-teal-600 text-teal-600 hover:bg-teal-50 shadow-sm hover:scale-[1.02] transition-transform"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate('/events', { state: { autoScrollToUpcoming: true } });
                        }}
                      >
                        <Icon name="CalenderIcon" className="w-6 h-6 mr-1" />
                        Join Event
                      </Button>

                      <Link
                        to={`/workspace/${workspace._id}`}
                        className="w-full inline-flex items-center justify-center rounded-md md:text-sm text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-[#0d9488] text-white hover:bg-[#0d9488]/90 h-11 md:h-9 px-4 rounded-lg text-sm font-semibold w-full shadow-sm hover:scale-[1.02] transition-transform"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-16 px-4">
            <Icon name="Search" className="w-10 h-10 mx-auto text-gray-300 mb-4" />

            <div className="text-gray-700 text-lg font-semibold mb-2">{emptyState.title}</div>

            <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed mb-6">
              {emptyState.message}
            </p>

            {hasActiveFilters && onClearFilters && (
              <Button
                variant="outline"
                className="border-teal-600 text-teal-600 hover:bg-teal-50"
                onClick={onClearFilters}
              >
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}

      {!infiniteScroll && entitiesData?.pagination && entitiesData.pagination.total > 0 && (
        <div className="mt-8 flex justify-center">
          <TablePagination
            page={page}
            totalCount={entitiesData.pagination.total}
            itemsPerPage={itemPerPage}
            onPageChange={setPage}
            variant="workspace"
          />
        </div>
      )}
    </div>
  );
};

export default WorkspaceList;
