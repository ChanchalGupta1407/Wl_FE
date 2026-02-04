import { useDispatch } from 'react-redux';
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
          <div className="absolute -inset-1 rounded-full bg-primary blur-sm opacity-70" />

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

        {/*  Date / Time / Amenities / Available Now  */}
        <div
          className="
    w-full
    flex items-center justify-between
    gap-5
    px-6 py-1
    rounded-xl
    bg-white/10
    border border-white
    backdrop-blur-2xl
    shadow-[0_10px_25px_rgba(0,0,0,0.25)]
    relative z-50
    overflow-visible mt-1
  "
        >
          {/*  Date */}
          <div className="flex items-center gap-3 min-w-[190px]">
            <Icon name="Calendar" className="w-6 h-6 text-white/90" />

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
            <Select value="Amenities" onValueChange={() => {}}>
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
                    <Icon name="Tag" className="w-4 h-4 text-white" />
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

          {/*  Available Now */}
          <div className="flex items-center gap-3">
            <span className="text-white/90 text-sm font-medium whitespace-nowrap">
              Available Now
            </span>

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

        {/*  space type  : */}
        <div
          className="
    w-full
    rounded-full
    bg-white/10
    border border-white/15
    backdrop-blur-2xl
    shadow-[0_10px_25px_rgba(0,0,0,0.25)]
    relative z-10 mt-0
  "
        >
          <div
            className="
      overflow-x-auto
      whitespace-nowrap
      custom-scrollbar
      mx-6
    "
          >
            <div className="flex items-center gap-2 px-4 py-2 w-max">
              <button
                type="button"
                onClick={() => dispatch(setSpaceType(''))}
                className={`
          px-4 py-2 rounded-full text-sm font-medium transition-all
          ${
            filters.spaceType === ''
              ? 'bg-primary text-white shadow-[0_0_20px_rgba(16,185,129,0.35)]'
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
                ? 'bg-primary text-white shadow-[0_0_20px_rgba(16,185,129,0.35)]'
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

        {/*   Amenities Pills  */}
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
          backdrop-blur-xl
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
