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
  const approvedWorkspaces = filteredWorkspaces.filter(
    (ws) => ws.audit_status === 'Approved'
  );
  // Collect all approved workspace IDs
  const approvedWorkspaceIds = approvedWorkspaces.map(ws => ws._id);

  const { data: promoData } = useGetPromoCodesByEntityQuery(
    { entityId: approvedWorkspaceIds[0] },
    { skip: approvedWorkspaceIds.length === 0 }
  );

  // For now, we fetch for the first approved workspace as an example
  const promoCodes = promoData?.data || [];

  const hasResults = approvedWorkspaces.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Results grid - keep a consistent min height when there are no results to avoid layout jump */}
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 ${!hasResults ? 'min-h-[40vh] place-items-center' : ''}`}>
        {hasResults
          ? approvedWorkspaces.map((workspace) => {
            const averageRating = workspace.mockReview?.rating || 0;
            const reviewCount = workspace.mockReview?.totalReviews || 0;

            const tables = Array.isArray(workspace.tables)
              ? workspace.tables
              : [];

            const totalSeats = tables.reduce(
              (sum, table) => sum + Number(table.occupancy || 0),
              0
            );

            return (
              <Card
                key={workspace._id}
                className="flex flex-col lg:flex-row gap-6 items-stretch shadow-md border rounded-xl overflow-hidden"
              >
                {/* Image */}
                {workspace.images?.[0] ? (
                  <img
                    src={workspace.images[0]}
                    alt={workspace.name}
                    className="w-full ml-2 md:w-auto lg:w-48 h-52 md:h-60 lg:h-64 object-cover rounded-xl self-center"
                  />
                ) : (
                  <div className="w-full lg:w-[192px] min-h-64 lg:min-w-48 flex items-center justify-center bg-gray rounded-xl">
                    <Icon name="ImageGallery" className="w-24 h-24 text-gray" />
                  </div>
                )}

                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  {/* Title + Rating */}
                  <div className="flex items-center justify-between gap-2 pt-3 px-4 lg:px-0">
                    <h2
                      title={workspace.name}
                      className="font-bold text-base border-b-2 pb-1 border-primary truncate cursor-pointer"
                    >
                      {workspace.name}
                    </h2>

                    <div className="flex items-center gap-1 mr-4 text-sm text-warning whitespace-nowrap">
                      <StarRating rating={averageRating} size={16} />
                      <span className="text-gray">({reviewCount})</span>
                    </div>
                  </div>

                  {/* Promo codes for this workspace's entity */}
                  {(() => {
                    const [showTerms, setShowTerms] = useState(false);
                    const promosFor = promoCodes.filter(
                      (p) => p.entity_id === workspace._id || p.entity_id === workspace.entity_id
                    );
                    if (!promosFor.length) return null;

                    const getDiscountText = (promo) => {
                      let parts = [];
                      if (promo.apply_to_fnb_orders) parts.push('F & B orders');
                      if (promo.apply_to_bookings) parts.push('Bookings');
                      if (parts.length === 0) return null;
                      return `Flat discount ${promo.discount_value}% on the ${parts.join(' and ')}`;
                    };

                    return (
                      <>
                        <div className="flex flex-wrap gap-2 mt-2 px-4 lg:px-0">
                          {promosFor.map((p) => (
                            <div key={p._id} className="bg-yellow-50 border border-yellow-200 text-sm px-3 py-2 rounded-md mr-2 flex flex-col">
                              {getDiscountText(p) && (
                                <span className="text-xs text-gray-700 mt-1">{getDiscountText(p)}</span>
                              )}
                              <button
                                className="text-[11px] text-blue-600 underline mt-1 text-left w-fit"
                                type="button"
                                onClick={() => setShowTerms(true)}
                              >
                                Terms and conditions apply
                              </button>
                            </div>
                          ))}
                        </div>
                        {showTerms && (
                          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                            <div className="bg-white rounded-xl p-6 max-w-xs w-full relative">
                              <button
                                className="absolute top-2 right-2 text-gray-500 hover:text-black"
                                onClick={() => setShowTerms(false)}
                              >
                                <Icon name="Close" className="w-6 h-6" />
                              </button>
                              <h3 className="font-bold mb-2">How to get discount?</h3>
                              <p className="mb-3 text-sm">To avail the discount, please register at:</p>
                              <Link
                                href="https://www.workleisure.in/register"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 underline break-all"
                              >
                                https://www.workleisure.in/register
                              </Link>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Address */}
                  <div className="flex items-center text-gray text-sm lg:relative lg:right-4 top-2">
                    <Icon name="MapPin" className="w-12 h-12 mr-1" />
                    {typeof workspace.address === 'object'
                      ? workspace.address?.formattedAddress ||
                      'Location not specified'
                      : workspace.address || 'Location not specified'}
                  </div>

                  {/* ✅ Availability (REAL, date/time based) */}
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray lg:relative lg:right-3">
                    <div className="flex items-center">
                      <Icon name="UserGroup" className="w-12 h-12 mr-1" />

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
                    <div className="flex items-center text-lg font-bold text-teal-primary mt-1 relative left-1.5 lg:relative lg:-left-1.5">
                      <Icon name="Rupee" className="w-10 h-10 mr-1" />
                      {workspace.pricePerHour.toLocaleString('en-IN')}/hr
                    </div>
                  ) : (
                    <span className="flex items-center md:text-lg md:font-bold text-teal-primary mb-4 relative left-5 lg:relative lg:left-2">
                      Price on request
                    </span>
                  )}

                  <div className="flex justify-center md:justify-end md:mr-4 mb-4">
                    <Link to={`/workspace/${workspace._id}`} className="mt-2">
                      <Button size="sm" className="shadow-md w-48">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })
          : (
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
