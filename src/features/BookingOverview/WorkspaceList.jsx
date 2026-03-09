import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Icon from '../../components/Icon/Icon';
import { Button } from '../../features/BookingOverview/ui/button';
import TablePagination from '../../components/Pagination';
import StarRating from '../EntityManager/Feedback/StarRating';
import WorkspaceAvailability from './WorkspaceAvailability';
import { useGetPromoCodesByEntityQuery } from '../../store/services/promoCodeApi';
import { useGetWishlistIdsQuery, useToggleWishlistMutation } from '../../store/services/userApi';
import NEARBY_CONFIG from '../../config/nearbyConfig';

// Separate component for promo codes to allow each workspace to fetch its own
const WorkspacePromoCodes = ({ workspaceId, entityId }) => {
  const { data: promoData } = useGetPromoCodesByEntityQuery(
    { entityId: workspaceId },
    { skip: !workspaceId },
  );

  const promoCodes = promoData?.data || [];

  const promosFor = promoCodes.filter(
    (p) => p.entity_id === workspaceId || p.entity_id === entityId,
  );

  if (!promosFor.length) return null;

  const getDiscountText = (promo) => {
    let parts = [];
    if (promo.apply_to_fnb_orders) parts.push('F & B');
    if (promo.apply_to_bookings) parts.push('Bookings');
    if (parts.length === 0) return null;
    return `${promo.discount_value}% off ${parts.join(' & ')}`;
  };

  return (
    <div className="flex flex-wrap gap-1.5 mt-1.5 ml-3">
      {promosFor.slice(0, 2).map((p) => (
        <span
          key={p._id}
          className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 text-[13px] text-amber-700 px-2 py-0.5 rounded-full font-medium"
        >
          🏷️ {getDiscountText(p)}
        </span>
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
  const workspacesToDisplay = filteredWorkspaces;
  const hasResults = workspacesToDisplay.length > 0;
  const navigate = useNavigate();
  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const { data: wishlistIds = [] } = useGetWishlistIdsQuery(undefined, { skip: !isAuthenticated });
  const [toggleWishlist] = useToggleWishlistMutation();

  const handleToggleWishlist = (e, entityId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleWishlist(entityId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-2">
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10 ${!hasResults ? 'min-h-[40vh] place-items-center' : ''}`}
      >
        {hasResults ? (
          workspacesToDisplay.map((workspace) => {
            const averageRating = workspace.mockReview?.rating || 5;
            const reviewCount = workspace.mockReview?.totalReviews || 0;

            const tables = Array.isArray(workspace.tables) ? workspace.tables : [];
            const totalSeats = workspace.totalSeats || tables.reduce((sum, table) => sum + Number(table.occupancy || 0), 0);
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
                className="group bg-white rounded-2xl border border-primary shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* ─── Image Section ─── */}
                <div className="relative w-full h-[200px] sm:h-[180px] md:h-[200px] overflow-hidden">
                  {workspace.images?.[0] ? (
                    <Link to={`/workspace/${workspace._id}`}>
                      <img
                        src={workspace.images[0]}
                        alt={workspace.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-50">
                      <Icon name="ImageGallery" className="w-16 h-16 text-gray-300" />
                    </div>
                  )}

                  {/* Wishlist heart overlay */}
                  <button
                    onClick={(e) => handleToggleWishlist(e, workspace._id)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
                    aria-label={wishlistIds.includes(workspace._id) ? 'Remove from wishlist' : 'Save workspace'}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={wishlistIds.includes(workspace._id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" className={`w-5 h-5 transition-colors ${wishlistIds.includes(workspace._id) ? 'text-red-500' : 'text-gray-500 hover:text-red-400'}`}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                  </button>

                  {/* Open Now badge */}
                  {workspace.isOpenNow && (
                    <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                      Open Now
                    </span>
                  )}
                </div>

                {/* ─── Info Section ─── */}
                <div className="flex flex-col flex-1 px-2 py-3 pt-2">
                  {/* Name */}
                  <Link to={`/workspace/${workspace._id}`} className="group/title">
                    <h3 className="font-bold text-gray-900 text-[15px] underline leading-normal truncate group-hover/title:text-teal-700 transition-colors ml-3">
                      {workspace.name}
                    </h3>
                  </Link>

                  {/* Location */}
                  <div className="flex items-center gap-1.5 mt-0 text-gray-500 text-[13px]">
                    <Icon name="MapPin" className="w-10 h-10 shrink-0" />
                    <span className="truncate">
                      {workspace.address?.formattedAddress || 'Location not specified'}
                    </span>
                    {hasCoords && workspace?.address?.formattedAddress && (
                      <a
                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary underline whitespace-nowrap shrink-0"
                      >
                        Get Directions
                      </a>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1.5 mt-0 ml-3.5">
                    <StarRating rating={averageRating} size={14} />
                    <span className="font-bold text-sm text-gray-800">{averageRating.toFixed(1)}</span>
                    {reviewCount > 0 && (
                      <span className="text-gray-400 text-xs">({reviewCount} reviews)</span>
                    )}
                  </div>

                  {/* Amenity Tags */}
                  {displayAmenities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5 ml-2.5">
                      {displayAmenities.map((amenity, idx) => {
                        // Listing API nests data as amenity.amenity.{value,icon}, detail API flattens it
                        const resolved = amenity?.amenity || amenity;
                        const name = resolved?.value || resolved?.name || `Amenity ${idx + 1}`;
                        const iconName = resolved?.icon;
                        return (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 text-gray-600 text-xs px-2.5 py-0.5 rounded-full"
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

                  {/* Promo codes */}
                  <WorkspacePromoCodes workspaceId={workspace._id} entityId={workspace.entity_id} />

                  {/* Spacer */}
                  <div className="flex-1 min-h-[8px]" />

                  {/* ─── Footer Bar ─── */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    {/* Seats left */}
                    <div className="flex items-center gap-1.5 text-sm text-gray-600 ml-2">
                      <Icon name="UserGroup" className="w-10 h-10" />
                      <WorkspaceAvailability
                        entityId={workspace._id}
                        totalSeats={totalSeats}
                        totalAvailableSeats={totalAvailableSeats}
                        selectedDate={selectedDate}
                        selectedFrom={selectedFrom}
                        selectedTo={selectedTo}
                      />
                    </div>

                    {/* Price + Book Now */}
                    <div className="flex items-center gap-3">
                      {workspace.pricePerHour > 0 ? (
                        <div className="text-right">
                          <div className="text-teal-700 font-bold text-base leading-tight">
                            ₹{workspace.pricePerHour.toLocaleString('en-IN')}<span className="text-xs font-normal text-gray-500">/hr</span>
                          </div>
                          <div className="text-[10px] text-gray-400 leading-tight">Starting price</div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500 italic">Price on request</span>
                      )}

                      <Link to={`/workspace/${workspace._id}`}>
                        <Button size="card" className="shadow-sm">
                          Book Now
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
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
