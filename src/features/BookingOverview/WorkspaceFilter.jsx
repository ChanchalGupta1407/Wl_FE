import useCanGoBack from '../../hooks/useCanGoBack';
import React, { useState, useCallback } from 'react';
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
  setOpenNow,
  removeAmenity,
  setNearby,
  setFilters,
  setWorkspaceCategory,
} from '../../store/slices/workspaceFilterSlice';
import { useGetWorkspaceCategoriesQuery } from '../../store/services/bookingApi';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { Label } from './ui/label';
import CommonDatePicker from '../../components/CommonDatePicker';
import CommonTimePicker from '../../components/CommonTimePicker';
import CitySelection from '../../pages/CitySelection';

const WorkspaceFilter = ({
  searchTerm,
  setSearchTerm,
  filters,
  allAmenities,
  allSpaceTypes,
  clearFilters,
  isCollapsed,
  onToggleCollapse,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();
  const { data: workspaceCategories = [], isLoading: isCategoriesLoading } =
    useGetWorkspaceCategoriesQuery();

  const activeFilterCount =
    filters.amenities.length +
    (filters.spaceType ? 1 : 0) +
    (filters.selectedDate ? 1 : 0) +
    (filters.workspaceCategory ? 1 : 0);

  // ---- Local state for the Sheet (mobile filter panel) ----
  const [localSpaceType, setLocalSpaceType] = useState(filters.spaceType);
  const [localAmenities, setLocalAmenities] = useState([...filters.amenities]);
  const [localSelectedDate, setLocalSelectedDate] = useState(filters.selectedDate);
  const [localSelectedFrom, setLocalSelectedFrom] = useState(filters.selectedFrom);
  const [localSelectedTo, setLocalSelectedTo] = useState(filters.selectedTo);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);

  // Sync local state FROM Redux when the Sheet opens
  const handleSheetOpen = useCallback(() => {
    setLocalSpaceType(filters.spaceType);
    setLocalAmenities([...filters.amenities]);
    setLocalSelectedDate(filters.selectedDate);
    setLocalSelectedFrom(filters.selectedFrom);
    setLocalSelectedTo(filters.selectedTo);
    setSheetOpen(true);
  }, [filters]);

  const handleLocalAmenityToggle = (amenity, checked) => {
    setLocalAmenities((prev) => (checked ? [...prev, amenity] : prev.filter((a) => a !== amenity)));
  };

  const handleApplyFilters = () => {
    dispatch(
      setFilters({
        spaceType: localSpaceType,
        amenities: localAmenities,
        selectedDate: localSelectedDate,
        selectedFrom: localSelectedFrom,
        selectedTo: localSelectedTo,
      }),
    );
    setSheetOpen(false);
  };

  const handleClearLocal = () => {
    setLocalSpaceType('');
    setLocalAmenities([]);
    setLocalSelectedDate('');
    setLocalSelectedFrom('');
    setLocalSelectedTo('');
    // Also clear Redux immediately so the parent list resets
    clearFilters();
  };

  const renderCategoryPills = (compact = false) => (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 ${compact ? 'py-2 px-4 border-b bg-white' : 'sm:gap-3 mb-6'}`}
    >
      <Button
        type="button"
        onClick={() => dispatch(setWorkspaceCategory(''))}
        className={`${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'} font-semibold rounded-full border transition-colors ${
          !filters.workspaceCategory
            ? 'bg-[#0d9488] text-white border-[#0d9488]'
            : 'bg-white text-gray-700 border-gray-200 hover:border-[#0d9488] hover:text-[#0d9488]'
        }`}
      >
        All
      </Button>
      {!isCategoriesLoading &&
        workspaceCategories.map((category) => (
          <Button
            key={category.id}
            type="button"
            onClick={() => dispatch(setWorkspaceCategory(category.id))}
            title={category.description}
            className={`${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'} font-semibold rounded-full border transition-colors ${
              filters.workspaceCategory === category.id
                ? 'bg-[#0d9488] text-white border-[#0d9488]'
                : 'bg-white text-gray-700 border-gray-200 hover:border-[#0d9488] hover:text-[#0d9488]'
            }`}
          >
            {category.label}
          </Button>
        ))}
    </div>
  );

  // ---- Collapsed View ----
  if (isCollapsed) {
    return (
      <div className="w-full border-b shadow-sm bg-white">
        <div className="py-2 px-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {canGoBack && (
              <Button
                className="flex items-center justify-center p-2 rounded-full hover:bg-gray-100 transition-colors"
                onClick={() => navigate(-1)}
                title="Back"
              >
                <Icon name="LeftArrow" className="w-5 h-5 text-gray-600" />
              </Button>
            )}
            <h2 className="text-sm font-semibold text-[#0d9488]">Find Your Perfect Workspace</h2>
            {(filters.amenities.length > 0 ||
              filters.spaceType ||
              filters.selectedDate ||
              filters.selectedFrom ||
              filters.selectedTo ||
              filters.workspaceCategory) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 text-white text-xs font-semibold px-2.5 py-0.5">
                {activeFilterCount} filters active
              </span>
            )}
          </div>
          <div className="relative -right-7 md:-right-5 xl:right-6">
            <Button
              onClick={onToggleCollapse}
              className="flex items-center gap-1 text-sm text-[#0d9488] font-medium hover:bg-teal-50 px-3 py-1.5 rounded-md transition-colors"
            >
              <span>Show Filters</span>
              <Icon name="ChevronDown" className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {renderCategoryPills(true)}
      </div>
    );
  }

  return (
    <div className="w-full border-b shadow-sm relative">
      {/* Toggle Button for Expanded View */}
      <div className="absolute top-3.5 md:top-7 right-2 xl:right-12 z-10"></div>

      <div className="px-4 md:px-4 xl:px-16 py-4 sm:py-6">
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute left-0">
            {canGoBack && (
              <Button
                className="flex items-center justify-center gap-2 bg-[#0d9488] text-white text-sm sm:text-base font-medium px-2 py-1 md:px-4 md:py-1.5 rounded-md shadow-sm border border-transparent hover:bg-teal-700 transition-colors"
                onClick={() => navigate(-1)}
                title="Back"
              >
                <Icon name="LeftArrowWhite" className="w-5 h-5" />
                {/* <span>Back</span> */}
              </Button>
            )}
          </div>

          <h1 className="text-sm sm:text-base md:text-2xl lg:text-3xl font-bold text-[#0d9488] text-center">
            Find Your Perfect Workspace
          </h1>
        </div>

        {/* Workspace Categories — from backend */}
        {renderCategoryPills()}

        <div className="flex flex-col md:flex-row lg:items-center gap-3 lg:gap-4 w-full">
          {/* City Selector */}
          <div className="w-full md:w-auto shrink-0">
            <Button
              variant="outline"
              className="flex items-center justify-center gap-2 px-4 py-2.5 border-[#0f766e] rounded-lg shadow-sm bg-white hover:bg-teal-50 transition w-full md:w-auto text-[#0d9488] font-medium h-[42px] border"
              onClick={() => setIsCityModalOpen(true)}
              title="Change City"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="truncate max-w-[150px]">
                {filters.selectedCity || 'Select City'}
              </span>
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:flex-1">
            <Icon
              name="Search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0d9488] w-5 h-5"
            />
            <Input
              placeholder="Search by name or location"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-full xl:max-w-3xl border border-[#0f766e] rounded-lg shadow-sm focus:ring-1 focus:ring-teal-primary placeholder:text-gray-400"
            />
          </div>

          {/* Open Now + Nearby */}
          <div className="flex items-center justify-center md:justify-end lg:justify-start gap-6">
            <Button
              onClick={onToggleCollapse}
              className="flex items-center gap-1 text-xs md:text-base underline text-[#0d9488] hover:text-[#0d9488] transition-colors font-bold"
              title="Hide Filters"
            >
              <span className="">Hide</span>
              <Icon name="ChevronUp" className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Checkbox
                id="openNow"
                checked={filters.openNow}
                onCheckedChange={(checked) => dispatch(setOpenNow(checked))}
                className="shrink-0 border-[#0f766e] data-[state=checked]:bg-[#0d9488] data-[state=checked]:border-[#0f766e] cursor-pointer w-5 h-5 rounded"
              />
              <label
                htmlFor="openNow"
                className="text-sm font-medium cursor-pointer select-none text-black text-nowrap"
              >
                Open now
              </label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="nearby"
                checked={filters.nearby}
                onCheckedChange={(checked) => dispatch(setNearby(checked))}
                className="shrink-0 border-[#0f766e] data-[state=checked]:bg-[#0d9488] data-[state=checked]:border-[#0f766e] cursor-pointer w-5 h-5 rounded"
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
            <Sheet
              open={sheetOpen}
              onOpenChange={(open) => {
                if (open) handleSheetOpen();
                else setSheetOpen(false);
              }}
            >
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center text-xs justify-center gap-2 px-4 md:py-2.5 py-1 border-[#0f766e] rounded-lg shadow-sm bg-white hover:bg-teal-50 transition w-full md:max-w-xl lg:w-auto text-[#0d9488] font-medium h-10 border"
                  title="Filters"
                >
                  <Icon name="Filter" className="w-6 h-6 text-[#0d9488] fill-teal-primary" />
                  <span>Filters</span>

                  {(filters.amenities.length > 0 ||
                    filters.spaceType ||
                    filters.selectedDate ||
                    filters.selectedFrom ||
                    filters.selectedTo ||
                    filters.workspaceCategory) && (
                    <span className="inline-flex items-center justify-center ml-1 rounded-full bg-teal-600 text-white text-xs font-bold w-5 h-5">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>

              <SheetContent className="w-full sm:max-w-md flex flex-col">
                <SheetHeader>
                  <SheetTitle>Advanced Filters</SheetTitle>
                </SheetHeader>

                <div className="mt-6 flex flex-col flex-1 overflow-hidden">
                  <Button
                    onClick={handleClearLocal}
                    variant="outline"
                    className="w-full mb-5 border-[#0f766e] text-[#0d9488] bg-white hover:bg-teal-50 rounded-lg"
                    title="Clear All Filters"
                  >
                    Clear All Filters
                  </Button>

                  {/* Scrollable filters area */}
                  <div className="flex-1 overflow-y-auto pr-1 space-y-4 scrollbar-hide">
                    {/* Space Type */}
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-900">Space Type</h3>
                      <Select
                        variant="legacy"
                        value={localSpaceType}
                        onValueChange={(value) => setLocalSpaceType(value)}
                      >
                        <SelectTrigger className="w-full border-[#0f766e] text-gray-700 bg-white h-10 px-3 text-sm">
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
                        <div className="col-span-2 mb-2">
                          <div className="border border-[#0f766e] rounded-lg shadow-sm h-[42px] flex items-center">
                            <CommonDatePicker
                              value={localSelectedDate}
                              onChange={(val) => setLocalSelectedDate(val)}
                              className="w-full"
                              theme="light"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <Label className="text-sm font-medium text-gray-700">From</Label>
                          <div className="border border-[#0f766e] rounded-lg shadow-sm h-[42px] flex items-center px-2">
                            <CommonTimePicker
                              value={localSelectedFrom}
                              onChange={(val) => setLocalSelectedFrom(val)}
                              className="w-full"
                              theme="light"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <Label className="text-sm font-medium text-gray-700">To</Label>
                          <div className="border border-[#0f766e] rounded-lg shadow-sm h-[42px] flex items-center px-2">
                            <CommonTimePicker
                              value={localSelectedTo}
                              onChange={(val) => setLocalSelectedTo(val)}
                              className="w-full"
                              theme="light"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-900">Amenities</h3>
                      <div className="grid grid-cols-1 gap-3">
                        {allAmenities.map((amenity) => (
                          <div
                            key={amenity}
                            className="flex items-center space-x-3 rounded-lg hover:border-[#0f766e] transition py-1"
                          >
                            <Checkbox
                              id={amenity}
                              checked={localAmenities.includes(amenity)}
                              onCheckedChange={(checked) =>
                                handleLocalAmenityToggle(amenity, checked)
                              }
                              className="data-[state=checked]:bg-[#0d9488] data-[state=checked]:border-[#0f766e]"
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

                  {/* Apply Filters Button — pinned at bottom */}
                  <div className="pt-4 pb-2 flex gap-3">
                    <Button
                      onClick={() => setSheetOpen(false)}
                      variant="outline"
                      className="w-1/2 border-[#0f766e] text-[#0d9488] font-semibold py-2.5 rounded-lg hover:bg-teal-50 transition-colors"
                      title="Cancel"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleApplyFilters}
                      className="w-1/2 bg-[#0d9488] text-white font-semibold py-2.5 rounded-lg hover:bg-teal-700 transition-colors"
                      title="Apply Filters"
                    >
                      Apply Filters
                    </Button>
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

      {/* City Selection Modal */}
      {isCityModalOpen && <CitySelection onClose={() => setIsCityModalOpen(false)} />}
    </div>
  );
};

export default WorkspaceFilter;
