import React from 'react';
import { Search, Filter, MapPin, Star, Clock, Users, IndianRupee, ArrowLeft } from 'lucide-react';
import { Input } from '../../features/BookingOverview/ui/input';
import { Button } from '../../features/BookingOverview/ui/button';
import { Checkbox } from '../../features/BookingOverview/ui/checkbox';
import { Badge } from '../../features/BookingOverview/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../features/BookingOverview/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../../features/BookingOverview/ui/sheet';
import { useDispatch } from 'react-redux';
import {
  setSpaceType,
  setOpenNow,
  addAmenity,
  removeAmenity,
  setPriceRange,
} from '../../store/slices/workspaceFilterSlice';

const WorkspaceFilter = ({ searchTerm, setSearchTerm, filters, allAmenities, clearFilters, handleBack }) => {
  const dispatch = useDispatch();

  const handleAmenityFilter = (amenity, checked) => {
    if (checked) {
      dispatch(addAmenity(amenity));
    } else {
      dispatch(removeAmenity(amenity));
    }
  };

  return (
    <div className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4 relative">
          {handleBack && (
            <Button variant="ghost" size="icon" onClick={handleBack} className="absolute left-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <h1 className="text-3xl font-bold text-center text-gray-900 flex-grow">
            Find Your Perfect Workspace
          </h1>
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
              onValueChange={(value) => dispatch(setSpaceType(value))}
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
                  dispatch(setOpenNow(checked))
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
                        dispatch(setPriceRange(value))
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
  );
};

export default WorkspaceFilter;
