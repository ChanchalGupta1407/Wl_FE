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
  // setPriceRange,
  setNearby,
  setSelectedDate,
  setSelectedFrom,
  setSelectedTo,
} from '../../store/slices/workspaceFilterSlice';
import { useNavigate } from 'react-router-dom';
// import Logo from '/public/WL.webp';
// import Footer from '../../components/Footer';
import Icon from '../../components/Icon/Icon';
import { Label } from './ui/label';

const WorkspaceFilter = ({
  searchTerm,
  setSearchTerm,
  filters,
  allAmenities,
  allSpaceTypes,
  clearFilters,
  // handleBack,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleAmenityFilter = (amenity, checked) => {
    if (checked) dispatch(addAmenity(amenity));
    else dispatch(removeAmenity(amenity));
  };

  return (
    <div className="w-full border-b shadow-sm">
      <div className="px-4 md:px-4 xl:px-16 py-4 sm:py-6">
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute left-0">
            <Button
              className="flex items-center justify-center gap-2 bg-teal-primary text-white text-sm sm:text-base font-medium px-2 py-1 md:px-4 md:py-1.5 rounded-md shadow-sm hover:bg-teal-700 transition-colors"
              onClick={() => navigate(-1)}
              title="Back"
            >
              <Icon name="ArrrowLeftWhite" className="w-5 h-5 text-white" />
              {/* <span>Back</span> */}
            </Button>
          </div>

          <h1 className="text-sm sm:text-base md:text-2xl lg:text-3xl font-bold text-teal-primary text-center">
            Find Your Perfect Workspace
          </h1>
        </div>

        <div className="flex flex-col md:flex-row lg:items-center gap-3 lg:gap-4 w-full">
          {/* Search Bar */}
          <div className="relative w-full lg:flex-1">
            <Icon
              name="Search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-primary w-5 h-5"
            />
            <Input
              placeholder="Search by name or location"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-full xl:max-w-3xl border border-teal-primary rounded-lg shadow-sm focus:ring-1 focus:ring-teal-primary placeholder:text-gray-400"
            />
          </div>

          {/* Open Now + Nearby */}
          <div className="flex items-center justify-center md:justify-end lg:justify-start gap-6">
            <div className="flex items-center gap-2">
              <Checkbox
                id="openNow"
                checked={filters.openNow}
                onCheckedChange={(checked) => dispatch(setOpenNow(checked))}
                className="shrink-0 border-teal-primary data-[state=checked]:bg-teal-primary data-[state=checked]:border-teal-primary cursor-pointer w-5 h-5 rounded"
              />
              <label
                htmlFor="openNow"
                className="text-sm font-medium cursor-pointer select-none text-black"
              >
                Open now
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="nearby"
                checked={filters.nearby}
                onCheckedChange={(checked) => dispatch(setNearby(checked))}
                className="shrink-0 border-teal-primary data-[state=checked]:bg-teal-primary data-[state=checked]:border-teal-primary cursor-pointer w-5 h-5 rounded"
              />
              <label
                htmlFor="nearby"
                className="text-sm font-medium cursor-pointer select-none text-black"
              >
                Nearby
              </label>
            </div>
          </div>

          {/* Advanced Filters Button */}
          <div className="w-full lg:w-auto lg:ml-auto">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border-teal-primary rounded-lg shadow-sm bg-white hover:bg-teal-50 transition w-full md:max-w-xl lg:w-auto text-teal-primary font-medium text-base h-10 border"
                  title="Filters"
                >
                  <Icon name="Filter" className="w-6 h-6 text-teal-primary fill-teal-primary" />
                  <span>Filters</span>

                  {(filters.amenities.length > 0 ||
                    filters.spaceType ||
                    filters.selectedDate ||
                    filters.selectedFrom ||
                    filters.selectedTo) && (
                    <Badge variant="primary" className="ml-1 bg-teal-primary text-white">
                      {filters.amenities.length}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>

              <SheetContent className="w-full sm:max-w-md">
                <SheetHeader>
                  <SheetTitle>Advanced Filters</SheetTitle>
                </SheetHeader>

                <div className="mt-6 flex flex-col h-full">
                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    className="w-full mb-5 border-teal-primary text-teal-primary bg-primary hover:bg-teal-50 rounded-lg"
                    title="Clear All Filters"
                  >
                    Clear All Filters
                  </Button>

                  {/* Scroll */}
                  <div className="flex-1 overflow-y-auto pr-1 space-y-4 scrollbar-hide">
                    {/* Space Type */}
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-900">Space Type</h3>

                      <Select
                        value={filters.spaceType}
                        onValueChange={(value) => dispatch(setSpaceType(value))}
                      >
                        <SelectTrigger className="w-full border-teal-primary text-gray-700 bg-white h-10 px-3 text-sm">
                          <SelectValue placeholder="Select Space Type" />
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
                    </div>

                    {/* Date + Time */}
                    <div>
                      <h3 className="font-semibold mb-1 text-gray-900">Date & Time</h3>

                      <div className="grid grid-cols-2 gap-3">
                        {/* DATE (full width) */}
                        <div className="col-span-2 mb-2">
                          <Input
                            type="date"
                            value={filters.selectedDate}
                            onChange={(e) => dispatch(setSelectedDate(e.target.value))}
                            className="w-full md:w-56 border border-teal-primary rounded-lg shadow-sm h-[42px]"
                          />
                        </div>

                        {/* FROM */}
                        <div className="flex flex-col gap-1">
                          <Label className="text-sm font-medium text-gray-700">From</Label>

                          <div className="relative">
                            {!filters.selectedFrom && (
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
                                HH:MM
                              </span>
                            )}
                            <Input
                              type="time"
                              step="60"
                              value={filters.selectedFrom}
                              onChange={(e) => dispatch(setSelectedFrom(e.target.value))}
                              className="w-full border border-teal-primary rounded-lg shadow-sm h-[42px] text-transparent focus:text-black"
                            />
                          </div>
                        </div>

                        {/* TO */}
                        <div className="flex flex-col gap-1">
                          <Label className="text-sm font-medium text-gray-700">To</Label>

                          <div className="relative">
                            {!filters.selectedTo && (
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
                                HH:MM
                              </span>
                            )}
                            <Input
                              type="time"
                              step="60"
                              value={filters.selectedTo}
                              onChange={(e) => dispatch(setSelectedTo(e.target.value))}
                              className="w-full border border-teal-primary rounded-lg shadow-sm h-[42px] text-transparent focus:text-black"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-900">Amenities</h3>

                      <div className="grid grid-cols-1  gap-3">
                        {allAmenities.map((amenity) => (
                          <div
                            key={amenity}
                            className="flex items-center space-x-3 rounded-lg hover:border-teal-primary transition py-1"
                          >
                            <Checkbox
                              id={amenity}
                              checked={filters.amenities.includes(amenity)}
                              onCheckedChange={(checked) => handleAmenityFilter(amenity, checked)}
                              className="data-[state=checked]:bg-teal-primary data-[state=checked]:border-teal-primary"
                            />
                            <label
                              htmlFor={amenity}
                              className="text-sm text-gray-700 cursor-pointer select-none"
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

        {/* Selected Amenities Chips */}
        {filters.amenities && filters.amenities.length > 0 && (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            {filters.amenities.slice(0, 4).map((amenity) => (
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

            {filters.amenities.length > 4 && (
              <Badge variant="outline" className="rounded-full px-3 py-1 text-sm">
                +{filters.amenities.length - 4}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkspaceFilter;
