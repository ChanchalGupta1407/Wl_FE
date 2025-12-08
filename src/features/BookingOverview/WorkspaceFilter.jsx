import React from 'react';

import { Input } from '../../features/BookingOverview/ui/input';
import Button from '../../components/common/Button';
import { Checkbox } from '../../features/BookingOverview/ui/checkbox';
import { Badge } from '../../features/BookingOverview/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../features/BookingOverview/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../features/BookingOverview/ui/sheet';
import { useDispatch } from 'react-redux';
import {
  setSpaceType,
  setOpenNow,
  addAmenity,
  removeAmenity,
  setPriceRange,
} from '../../store/slices/workspaceFilterSlice';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '/public/WL.webp';
import Footer from '../../components/Footer';
import Icon from '../../components/Icon/Icon';

const WorkspaceFilter = ({
  searchTerm,
  setSearchTerm,
  filters,
  allAmenities,
  clearFilters,
  handleBack,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleAmenityFilter = (amenity, checked) => {
    if (checked) dispatch(addAmenity(amenity));
    else dispatch(removeAmenity(amenity));
  };

  return (
    <div className="shadow-sm border-b w-full">
      <div className="py-6">
        <div className="flex items-center justify-between mb-4 relative">
          <h1 className="text-base md:text-2xl lg:text-3xl font-bold text-center text-teal-600 flex-grow">
            Find Your Perfect Workspace
          </h1>
        </div>

        <div className="flex flex-col md:flex-row md:items-center lg:flex lg:justify-center gap-4 lg:gap-10 pt-4 w-full">
          <div className="flex items-center border border-teal-600 rounded-lg bg-white shadow text-lg">
            <Button
              className="flex items-center gap-1 text-[18px] font-medium px-4"
              variant="teal"
              onClick={() => navigate('/')}
              title="Back"
            >
              <Icon name="LeftArrow" className="w-5 h-5 text-teal-600" />
              <span>Back</span>
            </Button>
          </div>

          <div className="relative flex-1 min-w-0 max-w-full md:max-w-xl w-full">
            <Icon
              name="Search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5"
            />
            <Input
              placeholder="Search by name, location, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 w-full border border-indigo-200 shadow-md hover:bg-white/80 focus:ring-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <Select
              value={filters.spaceType}
              onValueChange={(value) => dispatch(setSpaceType(value))}
            >
              <SelectTrigger className="w-full sm:w-44">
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
                onCheckedChange={(checked) => dispatch(setOpenNow(checked))}
              />
              <label htmlFor="openNow" className="text-sm font-medium">
                Open Now
              </label>
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 px-6 py-2 border border-teal-600 rounded-lg shadow bg-white hover:bg-teal-50 transition"
                  title="Filters"
                >
                  <span className="flex items-center justify-center">
                    <Icon name="Filter" className="w-5 h-5 text-teal-600" />
                  </span>
                  <span className="font-medium text-teal-700">Filters</span>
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
                  <div>
                    <h3 className="font-semibold mb-3">Price Range (per hour)</h3>
                    <Select
                      value={filters.priceRange}
                      onValueChange={(value) => dispatch(setPriceRange(value))}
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
                          <label htmlFor={amenity} className="text-sm">
                            {amenity}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button onClick={clearFilters} variant="outline" className="w-full" title="Clear All Filters">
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
