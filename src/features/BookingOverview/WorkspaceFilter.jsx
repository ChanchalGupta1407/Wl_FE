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
  setNearby,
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
  allSpaceTypes,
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
      <div className="py-4 sm:py-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4 relative">
          <h1 className="text-sm sm:text-base md:text-2xl lg:text-3xl font-bold text-center text-teal-primary flex-grow">
            Find Your Perfect Workspace
          </h1>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center lg:flex lg:justify-center lg:gap-5 pt-3 sm:pt-4 w-full px-4 sm:px-4">
          {/* Back Button */}
          <div className="flex items-center w-full md:w-auto">
            <Button
              className="flex items-center justify-center gap-2 bg-teal-primary text-white text-base font-medium px-6 py-2 rounded-md shadow-sm hover:bg-teal-700 transition-colors w-fit md:w-auto"
              onClick={() => navigate(-1)}
              title="Back"
            >
              <Icon name="ArrrowLeftWhite" className="w-5 h-5 text-white" />
              <span>Back</span>
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:max-w-xl">
            <Icon
              name="Search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-primary w-5 h-5"
            />
            <Input
              placeholder="Search by name or location"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-full border !border-teal-primary rounded-lg shadow-sm focus:ring-1 focus:ring-teal-primary placeholder:text-gray-400"
            />
          </div>

          {/* Filter Options Row: Space Type, Open Now, Nearby */}
          <div className="flex items-center justify-between gap-2 w-full md:w-auto">
            <Select
              value={filters.spaceType}
              onValueChange={(value) => dispatch(setSpaceType(value))}
            >
              <SelectTrigger className="w-[120px] sm:w-44 !border-teal-primary text-gray-700 bg-white h-10 px-3 text-xs sm:text-sm">
                <SelectValue placeholder="Space Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                {allSpaceTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Checkbox
                  id="openNow"
                  checked={filters.openNow}
                  onCheckedChange={(checked) => dispatch(setOpenNow(checked))}
                  className="shrink-0 !border-teal-primary data-[state=checked]:bg-teal-primary data-[state=checked]:!border-teal-primary cursor-pointer w-4 h-4 sm:w-5 sm:h-5 rounded"
                />
                <label
                  htmlFor="openNow"
                  className="text-xs sm:text-sm font-medium cursor-pointer select-none leading-none text-black"
                >
                  Open now
                </label>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <Checkbox
                  id="nearby"
                  checked={filters.nearby}
                  onCheckedChange={(checked) => dispatch(setNearby(checked))}
                  className="shrink-0 !border-teal-primary data-[state=checked]:bg-teal-primary data-[state=checked]:!border-teal-primary cursor-pointer w-4 h-4 sm:w-5 sm:h-5 rounded"
                />
                <label
                  htmlFor="nearby"
                  className="text-xs sm:text-sm font-medium cursor-pointer select-none leading-none text-black"
                >
                  Nearby
                </label>
              </div>
            </div>
          </div>

          {/* Filters Button - Full Width on Mobile */}
          <div className="w-full md:w-auto">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 !border-teal-primary rounded-lg shadow-sm bg-white hover:bg-teal-50 transition w-full md:w-auto text-teal-primary font-bold text-lg h-11"
                  title="Filters"
                >
                  <Icon name="Filter" className="w-5 h-5 text-teal-primary fill-teal-primary" />
                  <span>Filters</span>
                  {(filters.amenities.length > 0 || filters.priceRange) && (
                    <Badge variant="primary" className="ml-1 bg-teal-primary text-white">
                      {filters.amenities.length + (filters.priceRange ? 1 : 0)}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>

              {/* selected amenity chips moved below controls */}

              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Advanced Filters</SheetTitle>
                </SheetHeader>

                <div className="mt-6 flex flex-col h-full">
                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    className="w-full mb-6 border-teal-primary text-teal-primary bg-primary hover:bg-teal-50"
                    title="Clear All Filters"
                  >
                    Clear All Filters
                  </Button>

                  <div className="space-y-6 flex-1 overflow-y-auto scrollbar-hide">
                    {/* <div>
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
                    </div> */}

                    <div>
                      <h3 className="font-semibold mb-3 text-gray-900">Amenities</h3>
                      <div className="space-y-3">
                        {allAmenities.map((amenity) => (
                          <div key={amenity} className="flex items-center space-x-3 group">
                            <Checkbox
                              id={amenity}
                              checked={filters.amenities.includes(amenity)}
                              onCheckedChange={(checked) => handleAmenityFilter(amenity, checked)}
                              className="data-[state=checked]:bg-teal-primary data-[state=checked]:border-teal-primary"
                            />
                            <label
                              htmlFor={amenity}
                              className="text-sm text-gray-600 group-hover:text-teal-primary transition-colors cursor-pointer select-none"
                            >
                              {amenity}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
        {/* selected amenity chips row shown below controls */}
        {filters.amenities && filters.amenities.length > 0 && (
          <div className="mt-3 flex items-center gap-2 px-3 sm:px-4 xl:ml-20 lg:ml-0 flex-wrap">
            {filters.amenities.slice(0, 3).map((amenity) => (
              <Badge
                key={amenity}
                variant="outline"
                className="rounded-full px-3 py-1 text-sm flex items-center gap-2"
              >
                <span className="max-w-[160px] truncate">{amenity}</span>
                <button
                  type="button"
                  aria-label={`Remove ${amenity}`}
                  onClick={() => dispatch(removeAmenity(amenity))}
                  className="ml-1 text-sm font-bold leading-none opacity-70 hover:opacity-100"
                >
                  ×
                </button>
              </Badge>
            ))}
            {filters.amenities.length > 3 && (
              <Badge variant="outline" className="rounded-full px-3 py-1 text-sm">
                +{filters.amenities.length - 3}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkspaceFilter;
