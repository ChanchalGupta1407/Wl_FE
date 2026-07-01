import { useDispatch } from 'react-redux';
import { useState } from 'react';
import { Input } from '../features/BookingOverview/ui/input';
import {
  addAmenity,
  removeAmenity,
  setNearby,
  setOpenNow,
  setSelectedDate,
  setSelectedFrom,
  setSelectedTo,
  setSpaceType,
  setSelectedCity,
} from '../store/slices/workspaceFilterSlice';
import Icon from './Icon/Icon';
import CommonDatePicker from './CommonDatePicker';
import CommonTimePicker from './CommonTimePicker';

const CITIES = ['Jaipur', 'Ahmedabad', 'Kota'];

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
          <div className="absolute -inset-1 rounded-full bg-[#0d9488] blur-sm opacity-45" />

          <div className="relative z-10 rounded-full overflow-hidden">
            <Icon
              name="Search"
              className="absolute left-5 top-1/2 -translate-y-1/2 w-8 h-8 text-[#0d9488] z-20"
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

        {/* Advanced Filters Hidden on Landing Page */}
        <div className="hidden">
           {/* Legacy Desktop Filters code has been removed from this view to simplify the UI */}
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
                      ? 'bg-[#0d9488] text-white'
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
                        ? 'bg-[#0d9488] text-white'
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
