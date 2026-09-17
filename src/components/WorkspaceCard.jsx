import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Icon from './Icon/Icon';
import { Button } from '../features/BookingOverview/ui/button';
import StarRating from '../features/EntityManager/Feedback/StarRating';
import WorkspaceAvailability from '../features/BookingOverview/WorkspaceAvailability';
import { useGetPublicPromoCodesQuery } from '../store/services/promoCodeApi';
import { useGetWishlistIdsQuery, useToggleWishlistMutation } from '../store/services/userApi';
import { PromoCodeBadge } from './common/promo';


const WorkspacePromoCodes = ({ workspaceId, entityId, enablePromo, overlay }) => {
  const { data: promoData } = useGetPublicPromoCodesQuery(
    { is_active: true },
    { skip: !workspaceId || !enablePromo },
  );

  const promoCodes = promoData?.data || [];

  const promosFor = promoCodes.filter((p) => {
    const isExpired = (p.valid_until || p.validUntil) 
      ? new Date(p.valid_until || p.validUntil) < new Date() 
      : false;
    const matchesEntity = !p.is_global && (p.entity_id?._id === workspaceId || p.entity_id === workspaceId || (entityId && (p.entity_id?._id === entityId || p.entity_id === entityId)));
    return matchesEntity && !isExpired;
  });

  if (!promosFor.length) return null;

  const getDiscountText = (promo) => {
    let parts = [];
    if (promo.apply_to_fnb_orders) parts.push('F & B');
    if (promo.apply_to_bookings) parts.push('Bookings');
    if (parts.length === 0) return null;
    return `${promo.discount_value}% off ${parts.join(' & ')}`;
  };

  return (
    <div
      className={`flex flex-wrap gap-1.5 ${overlay ? 'absolute top-0 left-0 z-10 p-2' : 'mt-1.5 ml-2'}`}
    >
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

const WorkspaceCard = ({
  workspace,
  selectedDate,
  selectedFrom,
  selectedTo,
  enablePromo = true,
}) => {
  const averageRating = workspace.mockReview?.rating || 5;
  const reviewCount = workspace.mockReview?.totalReviews || 0;

  const tables = Array.isArray(workspace.tables) ? workspace.tables : [];
  const totalSeats =
    workspace.totalSeats !== undefined
      ? workspace.totalSeats
      : tables.reduce((sum, table) => sum + Number(table.occupancy || 0), 0);
  const totalAvailableSeats = workspace.totalAvailableSeats || 0;

  const amenities = Array.isArray(workspace.amenities) ? workspace.amenities : [];
  const displayAmenities = amenities.slice(0, 3);

  // Coordinates for Get Directions
  const lat = workspace?.latitude ?? workspace?.location?.coordinates?.[1];
  const lng = workspace?.longitude ?? workspace?.location?.coordinates?.[0];
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const navigate = useNavigate();
  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const { data: wishlistIds = [] } = useGetWishlistIdsQuery(undefined, { skip: !isAuthenticated });
  const [toggleWishlist] = useToggleWishlistMutation();
  const isWishlisted = wishlistIds.includes(workspace._id);

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    toggleWishlist(workspace._id);
  };

  return (
    <div className="group bg-white rounded-2xl border border-primary shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full w-[100%]">
      {/* ─── Image Section ─── */}
      <div className="relative w-full h-[160px] sm:h-[150px] md:h-[160px] overflow-hidden">
        {workspace.optimizedImages?.[0] || workspace.images?.[0] ? (
          <Link to={`/workspace/${workspace._id}`}>
            <img
              src={workspace.optimizedImages?.[0] || workspace.images[0]}
              alt={workspace.name}
              loading="lazy"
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
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save workspace'}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            className={`w-5 h-5 transition-colors ${isWishlisted ? 'text-red-500' : 'text-gray-500 hover:text-red-400'}`}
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
        <WorkspacePromoCodes
          workspaceId={workspace._id}
          entityId={workspace.entity_id}
          enablePromo={enablePromo}
          overlay
        />
      </div>

      {/* ─── Info Section ─── */}
      <div className="flex flex-col flex-1 px-2 py-1.5 pt-1">
        {/* Name */}
        <Link to={`/workspace/${workspace._id}`} className="group/title">
          <h3 className="font-bold text-gray-900 text-[16px] underline leading-normal truncate group-hover/title:text-teal-700 transition-colors ml-3">
            {workspace.name}
          </h3>
        </Link>

        {/* Location */}
        <div className="flex items-center gap-1.5 mt-1.5 text-gray-500 text-[13px]">
          <Icon name="MapPin" className="w-7 h-7 min-w-[28px] min-h-[28px] flex-none" />
          <span className="truncate">
            {workspace.address?.formattedAddress || 'Location not specified'}
          </span>
          {workspace?.address?.formattedAddress && (
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(workspace.address.formattedAddress)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#0d9488] underline whitespace-nowrap shrink-0"
            >
              Get Directions
            </a>
          )}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-1 ml-[10px]">
          <StarRating rating={averageRating} size={14} />
          <span className="font-bold text-sm text-gray-800">{averageRating.toFixed(1)}</span>
          {reviewCount > 0 && (
            <span className="text-gray-400 text-xs">({reviewCount} reviews)</span>
          )}
        </div>

        {/* Amenity Tags */}
        {displayAmenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2 ml-1.5">
            {displayAmenities.map((amenity, idx) => {
              // Listing API nests data as amenity.amenity.{value,icon}, detail API flattens it
              const resolved = amenity?.amenity || amenity;
              const name = resolved?.value || resolved?.name || `Amenity ${idx + 1}`;
              const iconName = resolved?.icon;
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-gray-50 border border-primary text-gray-600 text-[11px] px-2 py-[0.5px] rounded-full"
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

        {/* Spacer */}
        <div className="flex-1 min-h-[1px]" />

        {/* ─── Footer Bar ─── */}
        <div className="mt-2 pt-2 border-t border-gray-100 px-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-sm text-gray-600 min-w-0">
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
                <div className="text-teal-700 font-bold text-sm leading-tight">
                  Free
                </div>
              ) : Number(workspace.pricePerHour) > 0 ? (
                <>
                  <div className="text-teal-700 font-bold text-sm leading-tight">
                    ₹{Number(workspace.pricePerHour).toLocaleString('en-IN')}
                    <span className="text-[10px] font-normal text-gray-500">/hr</span>
                  </div>
                  <div className="text-[10px] text-gray-400 leading-tight">Starting price</div>
                </>
              ) : (
                <span className="text-[11px] text-gray-500 italic">Price on request</span>
              )}
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2">
            {/* <Button
              size="card"
              variant="outline"
              className="flex-1 border-teal-600 text-teal-600 hover:bg-teal-50 shadow-sm hover:scale-[1.02] transition-transform"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                if (!isAuthenticated) {
                  navigate('/signin');
                  return;
                }

                navigate('/events');
              }}
            >
              <Icon name="CalenderIcon" className="w-6 h-6 mr-1" />
              Join Event
            </Button> */}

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
              className="flex-1 inline-flex items-center justify-center rounded-md md:text-sm text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-[#0d9488] text-white hover:bg-[#0d9488]/90 h-11 md:h-9 px-4 rounded-lg text-sm font-semibold w-full shadow-sm"
            >
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceCard;
