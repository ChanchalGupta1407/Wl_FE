import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Clock, Users, IndianRupee } from 'lucide-react';
import { Button } from '../../features/BookingOverview/ui/button';
import { Card, CardContent, CardFooter } from '../../features/BookingOverview/ui/card';
import { Badge } from '../../features/BookingOverview/ui/badge';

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
      {filteredWorkspaces.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-xl mb-2">No workspaces found</div>
          <p className="text-gray-500">Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkspaces.map((workspace) => {
              const averageRating = workspace.mockReview?.rating || 0;
              const reviewCount = workspace.mockReview?.totalReviews || 0;
              return (
                <Card
                  key={workspace._id}
                  className="hover:shadow-lg transition-shadow duration-300 overflow-hidden"
                >
                  <div className="relative">
                    <img
                      src={workspace.images?.[0] || '/placeholder.jpg'}
                      alt={workspace.name}
                      className="w-full h-48 object-cover"
                    />
                    {workspace.isOpenNow && (
                      <Badge className="absolute top-2 right-2 bg-green-500 text-white">
                        <Clock className="w-3 h-3 mr-1" />
                        Open Now
                      </Badge>
                    )}
                    <div className="absolute top-2 left-2">
                      <Badge variant="secondary" className="bg-white/90 text-gray-700">
                        {workspace.type}
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-2 mt-4">
                      <h2 className="font-bold text-lg line-clamp-1">{workspace.name}</h2>
                      <div className="flex items-center gap-1 text-sm">
                        {renderStars(averageRating)}
                        <span className="text-gray-600 ml-1">({reviewCount})</span>
                      </div>
                    </div>

                    <div className="flex items-center text-gray-600 mb-3">
                      <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                      <span className="text-sm line-clamp-1">
                        {typeof workspace.address === 'object'
                          ? workspace.address.city || 'Location not specified'
                          : workspace.address || 'Location not specified'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="w-4 h-4 mr-1" />
                        <span>
                          {workspace.availableSeats}/{workspace.totalSeats} available
                        </span>
                      </div>
                      {workspace.pricePerHour > 0 ? (
                        <div className="flex items-center text-lg font-bold text-teal-600">
                          <IndianRupee className="w-4 h-4" />
                          <span>{workspace.pricePerHour.toLocaleString('en-IN')}/hr</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">Price on request</span>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="p-6 pt-0">
                    <Link to={`/workspace/${workspace._id}`} className="w-full">
                      <Button className="w-full">View Details</Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {entitiesData?.pagination && (
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                Page {page} of {Math.ceil(entitiesData.pagination.total / itemPerPage)}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * itemPerPage >= entitiesData.pagination.total}
                className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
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
