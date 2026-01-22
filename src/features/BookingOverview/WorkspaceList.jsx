import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { Button } from '../../features/BookingOverview/ui/button';
import { Card } from '../../features/BookingOverview/ui/card';
import TablePagination from '../../components/Pagination';
import StarRating from '../EntityManager/Feedback/StarRating';
import WorkspaceAvailability from './WorkspaceAvailability';
import { useGetPromoCodesByEntityQuery } from '../../store/services/promoCodeApi';

const WorkspaceList = ({
  filteredWorkspaces = [],
  entitiesData,
  page,
  itemPerPage,
  setPage,
  selectedDate,
  selectedFrom,
  selectedTo,
}) => {
  // Use filteredWorkspaces directly, trusting the API response
  const workspacesToDisplay = filteredWorkspaces;

  // Collect all workspace IDs
  const workspaceIds = workspacesToDisplay.map((ws) => ws._id);

  const { data: promoData } = useGetPromoCodesByEntityQuery(
    { entityId: workspaceIds[0] },
    { skip: workspaceIds.length === 0 },
  );

  // For now, we fetch for the first approved workspace as an example
  const promoCodes = promoData?.data || [];

  const hasResults = workspacesToDisplay.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Results grid - keep a consistent min height when there are no results to avoid layout jump */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 ${!hasResults ? 'min-h-[40vh] place-items-center' : ''}`}
      >
        {hasResults ? (
          workspacesToDisplay.map((workspace) => {
            const averageRating = workspace.mockReview?.rating || 0;
            const reviewCount = workspace.mockReview?.totalReviews || 0;

            const tables = Array.isArray(workspace.tables) ? workspace.tables : [];

            const totalSeats = tables.reduce((sum, table) => sum + Number(table.occupancy || 0), 0);

            return (
              <Card
                key={workspace._id}
                className="flex flex-col lg:flex-row gap-6 items-stretch shadow-md border rounded-xl overflow-hidden h-auto lg:h-[260px]"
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
                      {averageRating > 0 && reviewCount > 0 ? (
                        <>
                          <StarRating rating={averageRating} size={16} />
                          <span className="text-gray">({reviewCount})</span>
                        </>
                      ) : (
                        <span className="italic text-gray-700 text-sm">No Rating</span>
                      )}
                    </div>
                  </div>

                  {/* Promo codes for this workspace's entity */}
                  {(() => {
                    const promosFor = promoCodes.filter(
                      (p) => p.entity_id === workspace._id || p.entity_id === workspace.entity_id,
                    );

                    if (!promosFor.length) return null;

                    const getDiscountText = (promo) => {
                      let parts = [];
                      if (promo.apply_to_fnb_orders) parts.push('F & B orders');
                      if (promo.apply_to_bookings) parts.push('Bookings');
                      if (parts.length === 0) return null;

                      return `To get ${promo.discount_value}% instant discount on your ${parts.join(
                        ' and ',
                      )}`;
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
                  })()}

                  {/* Address */}
                  <div className="flex items-center text-gray text-sm mt-2 px-4 lg:px-0 lg:relative lg:right-4">
                    <Icon name="MapPin" className="w-5 h-5 mr-1 text-teal-primary shrink-0" />
                    <span className="truncate">
                      {typeof workspace.address === 'object'
                        ? workspace.address?.formattedAddress || 'Location not specified'
                        : workspace.address || 'Location not specified'}
                    </span>
                  </div>

                  {/* ✅ Availability (REAL, date/time based) */}
                  <div className="flex items-center gap-4 mt-2 px-4 lg:px-0 text-sm text-gray lg:relative lg:right-3">
                    <div className="flex items-center">
                      <Icon name="UserGroup" className="w-5 h-5 mr-1 text-teal-primary" />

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
                    <div className="flex items-center text-lg font-bold text-teal-primary mt-2 px-4 lg:px-0 lg:relative lg:-left-1.5">
                      <Icon name="Rupee" className="w-5 h-5 mr-1" />
                      {workspace.pricePerHour.toLocaleString('en-IN')}/hr
                    </div>
                  ) : (
                    <span className="flex items-center md:text-lg md:font-bold text-teal-primary mb-4 mt-2 px-4 lg:px-0 lg:relative lg:left-2">
                      Price on request
                    </span>
                  )}

                  <div className="mt-4 px-4 mb-4 lg:mt-0 lg:px-0 lg:mb-0 lg:absolute lg:bottom-4 lg:right-4">
                    <Link to={`/workspace/${workspace._id}`} className="block w-full lg:w-auto">
                      <Button size="sm" className="shadow-md w-full lg:w-44">
                        View Details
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
            <p className="text-gray">Try adjusting your filters or search terms</p>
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
