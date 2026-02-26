import { Link } from 'react-router-dom';
import Icon from './Icon/Icon';
import { Button } from '../features/BookingOverview/ui/button';
import { Card } from '../features/BookingOverview/ui/card';
import StarRating from '../features/EntityManager/Feedback/StarRating';
import WorkspaceAvailability from '../features/BookingOverview/WorkspaceAvailability';
import { useGetPromoCodesByEntityQuery } from '../store/services/promoCodeApi';
import { formatTo12Hour } from '../utils/timeUtils';

const WorkspacePromoCodes = ({ workspaceId, entityId, enablePromo }) => {
  const { data: promoData } = useGetPromoCodesByEntityQuery(
    { entityId: workspaceId },
    { skip: !workspaceId || !enablePromo },
  );

  const promoCodes = promoData?.data || [];

  const promosFor = promoCodes.filter(
    (p) => p.entity_id === workspaceId || p.entity_id === entityId,
  );

  if (!promosFor.length) return null;

  // if (!promosFor.length) {
  //   return <div className="mt-2 px-4 lg:px-0 h-[55px]" />;
  // }

  const getDiscountText = (promo) => {
    let parts = [];
    if (promo.apply_to_fnb_orders) parts.push('F & B orders');
    if (promo.apply_to_bookings) parts.push('Bookings');
    if (parts.length === 0) return null;

    return `To get ${promo.discount_value}% instant discount on your ${parts.join(' and ')}`;
  };

  return (
    <div className="flex flex-wrap gap-2 mt-2 px-4 lg:px-0 max-w-full overflow-hidden">
      {promosFor.map((p) => (
        <div
          key={p._id}
          className="bg-yellow-50 border border-yellow-200 text-sm px-3 py-1 rounded-md flex flex-col"
        >
          {getDiscountText(p) && (
            <span className="text-xs text-gray-700 break-words leading-4">
              {getDiscountText(p)}
            </span>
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
  const totalSeats = tables.reduce((sum, table) => sum + Number(table.occupancy || 0), 0);

  // Prefer labeled fields from API; fall back to GeoJSON coordinates[lng, lat]
  const lat = workspace?.latitude ?? workspace?.location?.coordinates?.[1];
  const lng = workspace?.longitude ?? workspace?.location?.coordinates?.[0];

  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const openGoogleMapsByCoords = (lat, lng) => {
    if (!lat || !lng) return;

    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const getTodayAvailability = (weeklyAvailability) => {
    if (!weeklyAvailability || typeof weeklyAvailability !== 'object') return null;

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return weeklyAvailability?.[today] || null;
  };

  const todayHours = getTodayAvailability(workspace.weeklyAvailability);

  return (
    <Card className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch shadow-md border rounded-xl overflow-hidden h-auto lg:h-[310px] xl:h-[250px] relative right-0.5 bg-white/90">
      <div className="w-full h-[180px] sm:h-[200px] md:h-[220px] lg:w-48 lg:h-auto lg:min-w-[192px] overflow-hidden shrink-0">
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
        <div className="flex items-center justify-between pt-1 px-4 lg:px-0 min-h-[36px] gap-2">
          <h2
            title={workspace.name}
            className="font-bold text-base border-b-2 truncate border-primary w-fit inline-block cursor-pointer"
          >
            {workspace.name}
          </h2>

          <div className="flex items-center gap-1 mr-2 text-sm whitespace-nowrap min-w-[90px] justify-end">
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

        {/* Promo codes */}
        <WorkspacePromoCodes
          workspaceId={workspace._id}
          entityId={workspace.entity_id}
          enablePromo={enablePromo}
        />

        {/* Address */}
        <div className="flex items-center text-gray gap-2 text-sm lg:relative lg:right-4 top-0">
          <Icon name="MapPin" className="w-10 h-10 ml-0.5" />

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

        <div className="flex items-center text-gray text-sm ml-2 lg:relative lg:right-3 top-0">
          <Icon name="Clock" className="w-6 h-6 mr-3" />

          {todayHours ? (
            todayHours.status === 'Closed' ? (
              <span className="text-danger font-medium text-sm">Closed Today</span>
            ) : (
              <span className="text-teal-primary font-semibold ml-1.5 lg:ml-0">
                Today: {formatTo12Hour(todayHours.open)} - {formatTo12Hour(todayHours.close)}
              </span>
            )
          ) : (
            <span className="text-gray-500 italic">Hours not available</span>
          )}
        </div>

        {/* Availability */}
        <div className="flex items-center gap-4 mt-0 text-sm text-gray ml-1 lg:relative lg:right-4">
          <div className="flex items-center">
            <Icon name="UserGroup" className="w-10 h-10 mr-2" />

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
          <div className="flex items-center text-sm font-bold text-teal-primary mt-0 relative left-1.5 lg:relative lg:-left-2.5 bottom-1.5">
            <Icon name="Rupee" className="w-10 h-10 mr-1.5" />
            <span className="mr-2 text-sm font-normal">Starts from</span>
            {workspace.pricePerHour.toLocaleString('en-IN')}/hr
          </div>
        ) : (
          <span className="flex items-center md:text-lg lg:text-sm lg:font-normal md:font-bold text-teal-primary mb-0 relative left-5 lg:relative lg:left-0">
            Price on request
          </span>
        )}

        <div className="mt-4 px-4 mb-4 lg:mt-0 lg:px-0 lg:mb-0 lg:absolute lg:bottom-2 lg:right-4">
          <Link to={`/workspace/${workspace._id}`} className="block w-full lg:w-auto">
            <Button size="homeButton" className="shadow-md w-full lg:w-28">
              Book Now
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default WorkspaceCard;
