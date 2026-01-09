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

        <div className="flex wflex-col gap-2 md:flex-row md:items-center lg:flex lg:justify-center lg:gap-5 pt-3 sm:pt-4 w-full px-3 sm:px-4">
          <div className="flex items-center md:border md:border-primary md:rounded-lg md:white-bg md:shadow text-lg w-full sm:w-auto">
            <Button
              className="flex items-center justify-center gap-1 bg-primary text-[16px] sm:text-[18px] font-medium px-3 sm:px-4  md:w-auto"
              onClick={() => navigate('/')}
              title="Back"
            >
              <Icon name="ArrrowLeftWhite" className="w-5 h-5" />
              <span>Back</span>
            </Button>
          </div>

          <div className="relative flex-1 min-w-0 max-w-full md:max-w-xl w-full">
            <Icon
              name="Search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray w-6 h-6 sm:w-8 sm:h-8"
            />
            <Input
              placeholder="Search by name, location, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 w-full border border-primary rounded-lg shadow-md hover:bg-white/80 focus:ring-[var(--focus-color)]"
            />
          </div>

          <div className="flex justify-between items-center gap-1 sm:gap-5 w-full sm:w-auto flex-wrap">
            <Select
              value={filters.spaceType}
              onValueChange={(value) => dispatch(setSpaceType(value))}
            >
              <SelectTrigger className="w-full sm:w-44">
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

            <div className="flex items-center gap-2 mt-2 sm:mt-0 whitespace-nowrap ">
              <Checkbox
                id="openNow"
                checked={filters.openNow}
                onCheckedChange={(checked) => dispatch(setOpenNow(checked))}
                className="shrink-0 data-[state=checked]:bg-teal-primary data-[state=checked]:border-teal-primary cursor-pointer"
              />
              <label
                htmlFor="openNow"
                className="text-xs sm:text-sm font-medium cursor-pointer select-none leading-none"
              >
                Open now
              </label>

            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="nearby"
                checked={filters.nearby}
                onCheckedChange={(checked) => dispatch(setNearby(checked))}
                className="data-[state=checked]:bg-teal-primary data-[state=checked]:border-teal-primary cursor-pointer"
              />
              <label htmlFor="nearby" className="text-xs sm:text-sm font-medium cursor-pointer select-none leading-none">
                Nearby
              </label>
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 border border-primary rounded-lg shadow white-bg hover:bg-[var(--bg-hover)] transition w-full sm:w-auto"
                  title="Filters"
                >
                  <span className="flex items-center justify-center">
                    <Icon name="Filter" className="w-5 h-5 text-teal-primary" />
                  </span>
                  <span className="font-medium">Filters</span>
                  {(filters.amenities.length > 0 || filters.priceRange) && (
                    <Badge variant="primary" className="ml-1">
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
