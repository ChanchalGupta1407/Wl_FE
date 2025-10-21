import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, Star, Clock, Users, IndianRupee } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';
import { useGetAllEntityDataMutation } from '../../store/services/bookingApi';
import toastService from '../../utils/toastService';

const WorkspaceListingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredWorkspaces, setFilteredWorkspaces] = useState([]);
  const [page, setPage] = useState(1);
  const [itemPerPage] = useState(10);
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    spaceType: '',
    openNow: false,
    amenities: [],
    priceRange: '',
  });

  // ✅ Fetch data from API
  const [getAllEntities, { data: entitiesData, isLoading, isError }] =
    useGetAllEntityDataMutation();

  // Fetch data on component mount and when filters change
  useEffect(() => {
    const fetchData = async () => {
      try {
        await getAllEntities({
          page,
          limit: itemPerPage,
          search: searchTerm,
        });
      } catch (error) {
        console.error('Error fetching entities:', error);
      }
    };

    fetchData();
  }, [page, itemPerPage, searchTerm]);

  // Update local state when API data changes
  useEffect(() => {
    if (entitiesData?.data && Array.isArray(entitiesData.data)) {
      setFilteredWorkspaces(entitiesData.data);
    } else {
      setFilteredWorkspaces([]);
    }
  }, [entitiesData]);

  // Add error handling for the API call
  useEffect(() => {
    if (isError) {
      console.error('Error fetching workspaces:', isError);
      toastService.error('Failed to load workspaces. Please try again later.');
    }
  }, [isError]);

  // Refetch function to be used elsewhere if needed
  const refetch = async () => {
    try {
      await getAllEntities({
        page,
        limit: itemPerPage,
        search: searchTerm,
      });
    } catch (error) {
      console.error('Error refetching data:', error);
    }
  };

  // Apply filters client-side
  useEffect(() => {
    if (!entitiesData?.data) return;

    const filtered = entitiesData.data.filter((workspace) => {
      // Search term filter
      const searchLower = searchTerm.toLowerCase();
      const locationString =
        typeof workspace.location === 'object'
          ? workspace.location
            ? JSON.stringify(workspace.location)
            : ''
          : String(workspace.location || '');

      const matchesSearch =
        workspace.name?.toLowerCase().includes(searchLower) ||
        locationString.toLowerCase().includes(searchLower) ||
        workspace.type?.toLowerCase().includes(searchLower);

      // Other filters
      const matchesType = !filters.spaceType || workspace.type === filters.spaceType;
      const matchesOpenNow = !filters.openNow || workspace.isOpenNow;
      const matchesAmenities =
        filters.amenities.length === 0 ||
        (workspace.amenities &&
          filters.amenities.every((amenity) => workspace.amenities.includes(amenity)));
      const matchesPrice = !filters.priceRange || checkPriceRange(workspace, filters.priceRange);

      return matchesSearch && matchesType && matchesOpenNow && matchesAmenities && matchesPrice;
    });

    setFilteredWorkspaces(filtered);
  }, [searchTerm, filters, entitiesData]);

  const checkPriceRange = (workspace, range) => {
    const hourlyPrice = workspace.pricePerHour || 0;
    if (hourlyPrice === 0) return false; 
    
    switch (range) {
      case 'under15':
        return hourlyPrice < 1500;
      case '15to25':
        return hourlyPrice >= 1500 && hourlyPrice <= 2500;
      case 'over25':
        return hourlyPrice > 2500;
      default:
        return true;
    }
  };

  const handleAmenityFilter = (amenity, checked) => {
    setFilters((prev) => ({
      ...prev,
      amenities: checked
        ? [...prev.amenities, amenity]
        : prev.amenities.filter((a) => a !== amenity),
    }));
  };

  const clearFilters = () => {
    setFilters({
      spaceType: '',
      openNow: false,
      amenities: [],
      priceRange: '',
    });
  };

  const handleBack = () => navigate(-1);

  // Render Stars with proper rating
  const renderStars = (rating) => {
    const rounded = Math.round(rating || 0);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rounded
                ? 'fill-yellow-500 text-yellow-500'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const allAmenities = Array.from(
    new Set(filteredWorkspaces.flatMap((w) => w.amenities || []))
  );

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-64">
        Loading workspaces...
      </div>
    );

  if (isError)
    return (
      <div className="text-center p-4 text-red-500">
        Error loading workspaces.
        <button
          onClick={refetch}
          className="ml-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-medium"
            >
              ← Back
            </Button>
            <h1 className="text-3xl font-bold text-center text-gray-900 mb-4">
              Find Your Perfect Workspace
            </h1>
            <div className="w-[60px]" />
          </div>

          <div className="text-end text-sm text-gray-600">
            {filteredWorkspaces.length} spaces available
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 pt-4">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by name, location, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 w-full"
              />
            </div>

            <div className="flex items-center gap-3 mt-3 sm:mt-0">
              <Select
                value={filters.spaceType}
                onValueChange={(value) =>
                  setFilters((prev) => ({ ...prev, spaceType: value }))
                }
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Space Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  <SelectItem value="Co-working Space">Co-working Space</SelectItem>
                  <SelectItem value="Café">Café</SelectItem>
                  <SelectItem value="Tech Hub">Tech Hub</SelectItem>
                  <SelectItem value="Study Space">Study Space</SelectItem>
                  <SelectItem value="Creative Space">Creative Space</SelectItem>
                  <SelectItem value="Business Center">Business Center</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="openNow"
                  checked={filters.openNow}
                  onCheckedChange={(checked) =>
                    setFilters((prev) => ({ ...prev, openNow: checked }))
                  }
                />
                <label htmlFor="openNow" className="text-sm font-medium">
                  Open Now
                </label>
              </div>

              {/* Advanced Filter Sheet */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="gap-2 px-6">
                    <Filter className="w-4 h-4" />
                    Filters
                    {(filters.amenities.length > 0 || filters.priceRange) && (
                      <Badge className="bg-teal-600 text-white ml-1">
                        {filters.amenities.length + (filters.priceRange ? 1 : 0)}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>

                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Advanced Filters</SheetTitle>
                  </SheetHeader>

                  <div className="mt-6 space-y-6">
                    {/* Price Filter */}
                    <div>
                      <h3 className="font-semibold mb-3">Price Range (per hour)</h3>
                      <Select
                        value={filters.priceRange}
                        onValueChange={(value) =>
                          setFilters((prev) => ({ ...prev, priceRange: value }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select price range" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Any Price</SelectItem>
                          <SelectItem value="under15">Under ₹1500</SelectItem>
                          <SelectItem value="15to25">₹1500 - ₹2500</SelectItem>
                          <SelectItem value="over25">Over ₹2500</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Amenities Filter */}
                    <div>
                      <h3 className="font-semibold mb-3">Amenities</h3>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {allAmenities.map((amenity) => (
                          <div key={amenity} className="flex items-center space-x-2">
                            <Checkbox
                              id={amenity}
                              checked={filters.amenities.includes(amenity)}
                              onCheckedChange={(checked) => handleAmenityFilter(amenity, checked)}
                            />
                            <label htmlFor={amenity} className="text-sm flex items-center gap-2">
                              {amenity}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button onClick={clearFilters} variant="outline" className="w-full">
                      Clear All Filters
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Cards */}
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
                        <h3 className="font-bold text-lg line-clamp-1">
                          {workspace.name}
                        </h3>
                        <div className="flex items-center gap-1 text-sm">
                          {renderStars(averageRating)}
                          <span className="text-gray-600 ml-1">
                            ({reviewCount})
                          </span>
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
                            <span>
                              {workspace.pricePerHour.toLocaleString('en-IN')}/hr
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">
                            Price on request
                          </span>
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
    </div>
  );
};

export default WorkspaceListingPage;