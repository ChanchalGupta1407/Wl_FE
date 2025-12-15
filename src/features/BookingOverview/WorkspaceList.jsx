import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { Button } from '../../features/BookingOverview/ui/button';
import { Card } from '../../features/BookingOverview/ui/card';

const WorkspaceList = ({
  filteredWorkspaces,
  entitiesData,
  page,
  itemPerPage,
  setPage,
  renderStars,
}) => {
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

                return (
                  <Card
                    key={workspace._id}
                    className="flex  gap-8 items-center shadow-md border rounded-xl relative overflow-hidden hover:shadow-lg transition"
                  >
                    {workspace.images?.[0] ? (
                      <img
                        src={workspace.images[0]}
                        alt={workspace.name}
                        className="w-48 h-48 object-cover rounded-md"
                      />
                    ) : (
                      <div className="w-48 h-48 flex items-center justify-center bg-gray rounded-md">
                        <Icon name="ImageGallery" className="w-10 h-10 text-gray" />
                      </div>
                    )}

                    <div className="flex flex-col gap-1 flex-1">
                      <div className="flex justify-between items-center ">
                        <h2 className="font-bold text-lg line-clamp-1 border-b-2 pb-1 border-primary">
                          {workspace.name}
                        </h2>
                        <div className="flex items-center gap-1 mr-4 text-sm text-warning whitespace-nowrap">
                          {renderStars(averageRating)}
                          <span className="text-gray">({reviewCount})</span>
                        </div>
                      </div>

                      <div className="flex items-center text-gray text-sm">
                        <Icon name="MapPin" className="w-6 h-6 mr-1" />
                        {typeof workspace.address === 'object'
                          ? workspace.address?.formattedAddress || 'Location not specified'
                          : workspace.address || 'Location not specified'}
                      </div>

                      <div className="flex items-center gap-4 mt-1 text-sm text-gray">
                        <div className="flex items-center">
                          <Icon name="UserGroup" className="w-6 h-6 mr-1" />
                          {workspace.availableSeats}/{workspace.totalSeats} available
                        </div>

                        {workspace.isOpenNow && (
                          <div className="flex items-center text-success text-xs font-semibold">
                            <Icon name="Clock" className="w-3 h-3 mr-1" /> Open Now
                          </div>
                        )}
                      </div>

                      {workspace.pricePerHour > 0 ? (
                        <div className="flex items-center text-lg font-bold text-teal-primary mt-1">
                          <Icon name="Rupee" className="w-4 h-4" />
                          {workspace.pricePerHour.toLocaleString('en-IN')}/hr
                        </div>
                      ) : (
                        <span className="text-sm text-gray">Price on request</span>
                      )}

                      <div className="flex justify-end mr-4 mb-1">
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
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-gray rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                Page {page} of {Math.ceil(entitiesData.pagination.total / itemPerPage)}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * itemPerPage >= entitiesData.pagination.total}
                className="px-4 py-2 bg-gray rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WorkspaceList;
