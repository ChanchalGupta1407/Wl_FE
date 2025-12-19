import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { Button } from '../../features/BookingOverview/ui/button';
import { Card } from '../../features/BookingOverview/ui/card';
import TablePagination from '../../components/Pagination';
import StarRating from '../EntityManager/Feedback/StarRating';
const WorkspaceList = ({ filteredWorkspaces, entitiesData, page, itemPerPage, setPage }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {filteredWorkspaces.filter((ws) => ws.audit_status === 'Approved').length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray text-xl mb-2">No workspaces found</div>
          <p className="text-gray">Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            {filteredWorkspaces
              .filter((workspace) => workspace.audit_status === 'Approved')
              .map((workspace) => {
                const averageRating = workspace.mockReview?.rating || 0;
                const reviewCount = workspace.mockReview?.totalReviews || 0;
                const tables = Array.isArray(workspace.tables) ? workspace.tables : [];
                const totalSeats = tables.reduce((sum, table) => sum + (table.occupancy || 0), 0);
                const availableSeats = tables
                  .filter((table) => table.isAvailable)
                  .reduce((sum, table) => sum + (table.occupancy || 0), 0);
                return (
                  <Card
                    key={workspace._id}
                    className="flex flex-col lg:flex-row gap-6 items-stretch shadow-md border rounded-xl overflow-hidden"
                  >
                    {workspace.images?.[0] ? (
                      <img
                        src={workspace.images[0]}
                        alt={workspace.name}
                        className=" h-52 md:h-60 lg:h-64 lg:w-48 object-cover rounded-xl "
                      />
                    ) : (
                      <div className="w-full lg:w-[192px] min-h-64 lg:min-w-48 flex items-center justify-center bg-gray rounded-xl">
                        <Icon name="ImageGallery" className="w-24 h-24 text-gray" />
                      </div>
                    )}
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 px-4 lg:px-0">
                        <h2
                          title={workspace.name}
                          className="font-bold text-base border-b-2 pb-1 border-primary truncate cursor-pointer"
                        >
                          {workspace.name}
                        </h2>
                        <div className="flex items-center gap-1 mr-4 text-sm text-warning whitespace-nowrap flex-shrink-0">
                          <StarRating rating={averageRating} size={16} />
                          <span className="text-gray">({reviewCount})</span>
                        </div>
                      </div>
                      <div className="flex items-center text-gray text-sm lg:relative lg:right-4 top-2">
                        <Icon name="MapPin" className="w-12 h-12 mr-1" />
                        {typeof workspace.address === 'object'
                          ? workspace.address?.formattedAddress || 'Location not specified'
                          : workspace.address || 'Location not specified'}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray lg:relative lg:right-3">
                        <div className="flex items-center">
                          <Icon name="UserGroup" className="w-12 h-12 mr-1" />
                          {totalSeats > 0 ? (
                            availableSeats > 0 ? (
                              <span className="text-success font-medium">
                                {availableSeats} seats available
                              </span>
                            ) : (
                              <span className="text-danger font-medium">
                                Fully booked
                              </span>
                            )
                          ) : (
                            <span className="text-gray">
                              Seat details not provided
                            </span>
                          )}
                        </div>
                        {workspace.isOpenNow && (
                          <div className="flex items-center text-success text-xs font-semibold">
                            <Icon name="Clock" className="w-3 h-3 mr-1" /> Open Now
                          </div>
                        )}
                      </div>
                      {workspace.pricePerHour > 0 ? (
                        <div className="flex items-center text-lg font-bold text-teal-primary mt-1 relative left-2 md:relative md:left-2 lg:relative lg:right-2">
                          <Icon name="Rupee" className="w-10 h-10" />
                          {workspace.pricePerHour.toLocaleString('en-IN')}/hr
                        </div>
                      ) : (
                        <span className="flex items-center md:text-lg md:font-bold text-teal-primary mb-4 relative left-14 md:relative md:left-14 lg:left-10 ">
                          Price on request
                        </span>
                      )}
                      <div className="flex justify-center md:justify-end md:mr-4 mb-4 lg:mb-1">
                        <Link to={`/workspace/${workspace._id}`} className="mt-2">
                          <Button size="sm" className="shadow-md w-48">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })}
          </div>
          {entitiesData?.pagination && (
            <div className="mt-8 flex justify-center">
              <TablePagination
                page={page}
                totalCount={entitiesData.pagination.total}
                itemsPerPage={itemPerPage}
                onPageChange={(newPage) => setPage(newPage)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default WorkspaceList;
