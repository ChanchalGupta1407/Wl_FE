import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Star, Clock, Users, IndianRupee } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { amenityIcons, workspaces } from '../../../public/dummydata';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';

const WorkspaceListingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredWorkspaces, setFilteredWorkspaces] = useState(workspaces);
  const [filters, setFilters] = useState({
    spaceType: '',
    openNow: false,
    amenities: [],
    priceRange: '',
  });

  useEffect(() => {
    let filtered = workspaces.filter((workspace) => {
      const matchesSearch =
        workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        workspace.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        workspace.type.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = !filters.spaceType || workspace.type === filters.spaceType;

      const matchesOpenNow = !filters.openNow || workspace.isOpenNow;

      const matchesAmenities =
        filters.amenities.length === 0 ||
        filters.amenities.every((amenity) => workspace.amenities.includes(amenity));

      const matchesPrice = !filters.priceRange || checkPriceRange(workspace, filters.priceRange);

      return matchesSearch && matchesType && matchesOpenNow && matchesAmenities && matchesPrice;
    });

    setFilteredWorkspaces(filtered);
  }, [searchTerm, filters]);

  const checkPriceRange = (workspace, range) => {
    const hourlyPrice = workspace.pricePerHour;
    switch (range) {
      case 'under15':
        return hourlyPrice < 15;
      case '15to25':
        return hourlyPrice >= 15 && hourlyPrice <= 25;
      case 'over25':
        return hourlyPrice > 25;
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

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'star-filled fill-current' : 'star-empty'}`}
          />
        ))}
      </div>
    );
  };

  const allAmenities = [...new Set(workspaces.flatMap((w) => w.amenities))];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Find Your Perfect Workspace</h1>
          </div>

          <div className="text-base text-end">{filteredWorkspaces.length} spaces available</div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 pt-4">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                data-testid="search-input"
                placeholder="Search by name, location, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 w-full"
              />
            </div>

            <div className="flex items-center gap-3 flex-nowrap mt-3 sm:mt-0">
              <Select
                value={filters.spaceType}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, spaceType: value }))}
              >
                <SelectTrigger data-testid="space-type-filter" className="w-48">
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
                  data-testid="open-now-filter"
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

              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    data-testid="advanced-filters-btn"
                    variant="outline"
                    className="gap-2 px-6"
                  >
                    <Filter className="w-4 h-4" />
                    Filters
                    {(filters.amenities.length > 0 || filters.priceRange) && (
                      <Badge className="bg-teal-primary text-white ml-1">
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
                    <div>
                      <h3 className="font-semibold mb-3">Price Range (per hour)</h3>
                      <Select
                        value={filters.priceRange}
                        onValueChange={(value) =>
                          setFilters((prev) => ({ ...prev, priceRange: value }))
                        }
                      >
                        <SelectTrigger data-testid="price-range-filter">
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

                    <div>
                      <h3 className="font-semibold mb-3">Amenities</h3>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {allAmenities.map((amenity) => (
                          <div key={amenity} className="flex items-center space-x-2">
                            <Checkbox
                              data-testid={`amenity-${amenity.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                              id={amenity}
                              checked={filters.amenities.includes(amenity)}
                              onCheckedChange={(checked) => handleAmenityFilter(amenity, checked)}
                            />
                            <label htmlFor={amenity} className="text-sm flex items-center gap-2">
                              <span>{amenityIcons[amenity] || '•'}</span>
                              {amenity}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button
                      data-testid="clear-filters-btn"
                      onClick={clearFilters}
                      variant="outline"
                      className="w-full"
                    >
                      Clear All Filters
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {filteredWorkspaces.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-xl mb-2">No workspaces found</div>
            <p className="text-gray-500">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkspaces.map((workspace) => (
              <Card
                key={workspace.id}
                data-testid={`workspace-card-${workspace.id}`}
                className="hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              >
                <div className="relative">
                  <img
                    src={workspace.images[0]}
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
                    <h3 className="font-bold text-lg line-clamp-1 ">{workspace.name}</h3>
                    <div className="flex items-center gap-1 text-sm">
                      {renderStars(workspace.rating)}
                      <span className="text-gray-600 ml-1">({workspace.reviewCount})</span>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 mb-3">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{workspace.location}</span>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-1" />
                      <span>
                        {workspace.availableSeats}/{workspace.totalSeats} available
                      </span>
                    </div>
                    <div className="flex items-center text-lg font-bold text-teal-primary">
                      <IndianRupee className="w-4 h-4" />
                      <span>{workspace.pricePerHour}/hr</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {workspace.highlights.slice(0, 3).map((highlight, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="text-xs border-teal-primary/30 text-teal-primary"
                      >
                        {highlight}
                      </Badge>
                    ))}
                    {workspace.highlights.length > 3 && (
                      <Badge variant="outline" className="text-xs text-gray-500">
                        +{workspace.highlights.length - 3} more
                      </Badge>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="p-6 pt-0">
                  <Link to={`/booking/workspace/${workspace.id}`} className="w-full">
                    <div className="w-full btn-teal text-center rounded-lg">
                      <Button>View Details & Book</Button>
                    </div>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkspaceListingPage;
