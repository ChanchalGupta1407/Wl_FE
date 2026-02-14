import { useDispatch } from 'react-redux';
import { useState } from 'react';
import { Input } from '../features/BookingOverview/ui/input';
import { Checkbox } from '../features/BookingOverview/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../features/BookingOverview/ui/select';
import {
  addAmenity,
  removeAmenity,
  setNearby,
  setOpenNow,
  setSelectedDate,
  setSelectedFrom,
  setSelectedTo,
  setSpaceType,
} from '../store/slices/workspaceFilterSlice';
import Icon from './Icon/Icon';
import CommonDatePicker from './CommonDatePicker';
import CommonTimePicker from './CommonTimePicker';

const HeroWorkspaceFilter = ({
  searchTerm,
  setSearchTerm,
  filters,
  allAmenities,
  allSpaceTypes,
}) => {
  const dispatch = useDispatch();

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const handleAmenityFilter = (amenity, checked) => {
    if (checked) dispatch(addAmenity(amenity));
    else dispatch(removeAmenity(amenity));
  };

  const selectedAmenitiesCount = filters.amenities?.length || 0;

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4 px-1 md:px-2 lg:px-2.5">
        {/* Search */}
        <div className="relative w-full rounded-full">
          <div className="absolute -inset-1 rounded-full bg-primary blur-sm opacity-45" />

          <div className="relative z-10 rounded-full overflow-hidden">
            <Icon
              name="Search"
              className="absolute left-5 top-1/2 -translate-y-1/2 w-8 h-8 text-teal-primary z-20"
            />

            <Input
              placeholder="Search by name or location"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="
                h-[58px]
                w-full
                rounded-full
                pl-14
                pr-32
                text-black
                placeholder:text-gray-500
                bg-white/90
                border border-white/40
                shadow-[0_6px_25px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                focus-visible:ring-0
              "
            />

            <div className="absolute right-5 top-1/2 -translate-y-1/2 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => dispatch(setNearby(!filters.nearby))}
                className={`
                  w-6 h-6 rounded-md border flex items-center justify-center
                  ${filters.nearby ? 'border-primary' : 'bg-white border-gray-400'}
                `}
              >
                {filters.nearby && <Icon name="Checkmark" className="w-7 h-7 text-white" />}
              </button>

              <span className="text-sm font-medium text-black">Nearby</span>
            </div>
          </div>
        </div>

        {/* SM + MD */}
        <div
          className="
            flex lg:hidden
            w-full
            items-center justify-between
            gap-4 px-3
           md:px-5 py-3
            rounded-full
            bg-white/10
            border border-white/20
            backdrop-blur-2xl
            shadow-[0_10px_25px_rgba(0,0,0,0.25)]
            mt-1
          "
        >
          <button
            type="button"
            onClick={() => setShowMobileFilters((p) => !p)}
            className="flex items-center gap-3 text-white font-medium"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 md:w-8 md:h-8 rounded-full bg-white/15 border border-white/20">
              <Icon name="Filter" className="w-6 h-6 text-teal-primary fill-teal-primary" />
            </span>

            <span className="flex items-center gap-2 text-sm">
              Filters
              {(filters.amenities?.length > 0 ||
                filters.selectedDate ||
                filters.selectedFrom ||
                filters.selectedTo) && (
                <span className="flex items-center justify-center text-xs w-5 h-5 rounded-full bg-primary text-white">
                  {filters.amenities?.length || 1}
                </span>
              )}
            </span>
          </button>

          {/* Open Now Toggle */}
          <div className="flex items-center gap-3">
            <span className="text-white/90 text-sm font-medium text-nowrap">Open Now</span>

            <button
              type="button"
              onClick={() => dispatch(setOpenNow(!filters.openNow))}
              className={`
                relative w-12 h-6 left-0 rounded-full transition-all
                ${filters.openNow ? 'bg-primary' : 'bg-white/25'}
              `}
            >
              <span
                className={`
                  absolute top-[3px] left-[3px] w-[18px] h-[18px] rounded-full bg-white transition-all
                  ${filters.openNow ? 'translate-x-6' : 'translate-x-0'}
                `}
              />
            </button>
          </div>
        </div>

        {/* SM + MD Filters */}
        {showMobileFilters && (
          <div className="flex lg:hidden flex-col gap-4 w-full mt-2 relative z-[200] overflow-visible">
            {/* DATE + AMENITIES ROW */}
            <div className="grid items-center grid-cols-1 md:grid-cols-2 gap-4 relative z-[210] overflow-visible">
              {/* DATE */}
              <div
                className="
          relative
z-[220]
overflow-visible
rounded-lg
bg-white/10
border border-white/20
backdrop-blur-2xl
shadow-[0_10px_25px_rgba(0,0,0,0.25)]
px-4 py-1.5

        "
              >
                <div className="flex items-center gap-3">
                  {/* <Icon name="Calendar" className="w-5 h-5 text-white/80" /> */}

                  <CommonDatePicker
                    value={filters.selectedDate}
                    onChange={(val) => dispatch(setSelectedDate(val))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* AMENITIES */}
              <div
                className="
         relative
z-[220]
overflow-visible
rounded-lg
bg-white/10
border border-white/20
backdrop-blur-2xl
shadow-[0_10px_25px_rgba(0,0,0,0.25)]
px-4 py-1

        "
              >
                <Select
                variant="legacy"
                closeOnSelect={false}>
                  <SelectTrigger
                    className="
              h-1
              rounded-lg
              bg-white/5
              border border-primary/60
              text-white
              shadow-none
              focus:ring-0
            "
                  >
                    <SelectValue
                      placeholder={
                        selectedAmenitiesCount > 0
                          ? `Amenities (${selectedAmenitiesCount})`
                          : 'Amenities'
                      }
                    />
                  </SelectTrigger>

                  <SelectContent className="z-[999999] max-h-[280px] overflow-y-auto">
                    <SelectItem value="__hidden__" className="hidden" />

                    <div className="p-3 space-y-2">
                      {allAmenities.map((amenity) => (
                        <div key={amenity} className="flex items-center gap-3">
                          <label className="flex items-center gap-3">
                            <Checkbox
                              id={`amenity-mobile-${amenity}`}
                              checked={filters.amenities.includes(amenity)}
                              onCheckedChange={(checked) => handleAmenityFilter(amenity, checked)}
                            />

                            <span className="text-sm text-gray-700">{amenity}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* TIME ROW */}
            <div className="grid grid-cols-2 gap-4">
              {/* FROM */}
              <div
                className="
          rounded-2xl
          bg-white/10
          border border-white/20
          backdrop-blur-2xl
          shadow-[0_10px_25px_rgba(0,0,0,0.25)]
          px-4 py-3
        "
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center text-white/70 text-sm">
                    <span className="w-0 h-0 bg-primary" />
                    From
                  </div>

                  <CommonTimePicker
                    value={filters.selectedFrom}
                    onChange={(val) => dispatch(setSelectedFrom(val))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* TO */}
              <div
                className="
          rounded-2xl
          bg-white/10
          border border-white/20
          backdrop-blur-2xl
          shadow-[0_10px_25px_rgba(0,0,0,0.25)]
          px-4 py-3
        "
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center text-white/70 text-sm">
                    <Icon name="Clock" className="w-0 h-0" />
                    To
                  </div>

                  <CommonTimePicker
                    value={filters.selectedTo}
                    onChange={(val) => dispatch(setSelectedTo(val))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LG Original */}
        <div
          className="
            hidden lg:flex
            w-full
            items-center justify-between
            gap-3
            px-2 py-1
            rounded-xl
            bg-white/10
            border border-white
            backdrop-blur-2xl
            shadow-[0_10px_25px_rgba(0,0,0,0.25)]
            relative z-50
            overflow-visible mt-1
          "
        >
          {/*  ORIGINAL  */}
          <div className="flex items-center gap-3 min-w-[190px]">
            {/* <Icon name="Calendar" className="w-6 h-6 text-white/90" /> */}

            <CommonDatePicker
              value={filters.selectedDate}
              onChange={(val) => dispatch(setSelectedDate(val))}
              className="w-[155px]"
            />
          </div>

          {/* divider */}
          <div className="hidden md:block w-[1px] h-10 bg-white/20" />

          {/*  Time  */}
          <div className="flex items-center gap-3 min-w-[260px] justify-center">
            <Icon name="Clock" className="w-9 h-9 text-teal-primary" />

            <CommonTimePicker
              value={filters.selectedFrom}
              onChange={(val) => dispatch(setSelectedFrom(val))}
              className="w-[95px]"
              placeholder="From"
            />

            <span className="text-white/70 text-sm">→</span>

            <CommonTimePicker
              value={filters.selectedTo}
              onChange={(val) => dispatch(setSelectedTo(val))}
              className="w-[95px]"
              placeholder="To"
            />
          </div>

          {/* divider */}
          <div className="hidden md:block w-[1px] h-12 bg-white/20" />

          {/*  Amenities */}
          <div className="min-w-[150px]">
            <Select variant="legacy">
              <SelectTrigger
                className="
                  h-10
                  rounded-xl
                  bg-transparent
                  border-none
                  text-white
                  shadow-none
                  focus:ring-0
                  px-0
                "
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/15 border border-white/20">
                    {/* <Icon name="Tag" className="w-4 h-4 text-white" /> */}
                  </span>

                  <SelectValue
                    placeholder={
                      selectedAmenitiesCount > 0
                        ? `Amenities (${selectedAmenitiesCount})`
                        : 'Amenities'
                    }
                  />
                </div>
              </SelectTrigger>

              <SelectContent
                position="popper"
                side="bottom"
                align="start"
                sideOffset={12}
                className="z-[9999] max-h-[280px] overflow-y-auto"
              >
                <SelectItem value="__hidden__" className="hidden" />

                <div className="p-3 space-y-2">
                  {allAmenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-gray-50"
                    >
                      <Checkbox
                        id={`amenity-${amenity}`}
                        checked={filters.amenities.includes(amenity)}
                        onCheckedChange={(checked) => handleAmenityFilter(amenity, checked)}
                        className="data-[state=checked]:bg-[#0d9488] data-[state=checked]:border-emerald-500"
                      />
                      <label
                        htmlFor={`amenity-${amenity}`}
                        className="text-sm text-gray-700 cursor-pointer select-none truncate"
                      >
                        {amenity}
                      </label>
                    </div>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>

          {/*  Open Now */}
          <div className="flex items-center gap-3 mr-4">
            <span className="text-white/90 text-sm font-medium whitespace-nowrap">Open Now</span>

            <button
              type="button"
              onClick={() => dispatch(setOpenNow(!filters.openNow))}
              className={`
                relative w-12 h-6 rounded-full transition-all
                ${filters.openNow ? 'bg-primary' : 'bg-white/25'}
              `}
            >
              <span
                className={`
                  absolute top-[3px] left-[3px] w-[18px] h-[18px] rounded-full bg-white transition-all
                  ${filters.openNow ? 'translate-x-6' : 'translate-x-0'}
                `}
              />
            </button>
          </div>
        </div>

        {/* Space Types  */}
        <div
          className="
            w-full
            rounded-full
            bg-white/10
            border border-white/15
            backdrop-blur-2xl
            shadow-[0_10px_25px_rgba(0,0,0,0.25)]
          "
        >
          <div className="overflow-x-auto whitespace-nowrap custom-scrollbar mx-6">
            <div className="flex items-center gap-2 px-4 py-2 w-max">
              <button
                type="button"
                onClick={() => dispatch(setSpaceType(''))}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium transition-all
                  ${
                    filters.spaceType === ''
                      ? 'bg-primary text-white'
                      : 'text-white/80 hover:text-white'
                  }
                `}
              >
                All
              </button>

              {allSpaceTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => dispatch(setSpaceType(type))}
                  className={`
                    px-4 py-2 rounded-full text-base font-medium transition-all
                    ${
                      filters.spaceType === type
                        ? 'bg-primary text-white'
                        : 'text-white/80 hover:text-white'
                    }
                  `}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/*  Amenities Pills  */}
        {filters.amenities && filters.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {filters.amenities.map((amenity) => (
              <div
                key={amenity}
                className="
                  flex items-center gap-2
                  px-4 py-2
                  rounded-full
                  bg-white/15
                  border border-white/20
                  text-white text-sm
                "
              >
                <span className="truncate max-w-[180px]">{amenity}</span>

                <button
                  type="button"
                  onClick={() => dispatch(removeAmenity(amenity))}
                  className="text-white/80 hover:text-white font-bold"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroWorkspaceFilter;
