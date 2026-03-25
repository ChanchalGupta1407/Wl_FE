import React, { useCallback, useEffect, useState, useRef } from 'react';
import { clearAllFilters } from '../store/slices/workspaceFilterSlice';
import { useGetAmenitiesQuery, useGetSpaceTypesQuery } from '../store/services/masterDataApi';
import { useDispatch, useSelector } from 'react-redux';
import { useGetAllEntityDataMutation } from '../store/services/bookingApi';
import WorkspaceHeroSlider from './WorkspaceHeroSlider';
import HeroWorkspaceFilter from './HeroWorkspaceFilter';
import toastService from '../utils/toastService';
import { debounce } from '../utils/helperFunctions';
import NEARBY_CONFIG from '../config/nearbyConfig';
const S3_BASE = import.meta.env.VITE_S3_ASSETS_URL || '';

const slides = [
  {
    bg: `${S3_BASE}/Slider1.webp`,
    line1: 'You own,',
    line2: 'Your own workspace',
  },
  {
    bg: `${S3_BASE}/Slider2.webp`,
    line1: 'Flexible workspaces,',
    line2: 'Without an extra overhead',
  },
  {
    bg: `${S3_BASE}/Slider3.webp`,
    line1: 'Turn idle hours into ',
    line2: 'income',
  },
];

export const useSmoothScroll = (targetId) => {
  return useCallback(
    (e) => {
      e?.preventDefault();
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [targetId],
  );
};

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState(null);

  const dispatch = useDispatch();
  const filters = useSelector((state) => state.workspaceFilter);

  const { data: amenitiesData } = useGetAmenitiesQuery();
  const { data: spaceTypesData } = useGetSpaceTypesQuery();
  const [getAllEntities, { data: heroEntitiesData, isLoading, isFetching }] =
    useGetAllEntityDataMutation();
  const [heroWorkspacesBuffer, setHeroWorkspacesBuffer] = useState(undefined);

  useEffect(() => {
    if (heroEntitiesData) {
      setHeroWorkspacesBuffer(heroEntitiesData);
    }
  }, [heroEntitiesData]);

  const allAmenities = amenitiesData?.masterData?.map((amenity) => amenity.value) || [];
  const allSpaceTypes = spaceTypesData?.masterData?.map((spaceType) => spaceType.value) || [];

  const clearFilters = () => {
    dispatch(clearAllFilters());
  };

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 9000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!filters.nearby) {
      setUserLocation(null);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          // eslint-disable-next-line no-console
          toastService.error('Error getting location:', error);
          toastService.error('Unable to get your location. Please enable location services.');
        },
      );
    } else {
      toastService.error('Geolocation is not supported by this browser.');
    }
  }, [filters.nearby]);

  const sliderWorkspaces = Array.isArray(heroWorkspacesBuffer?.data) ? heroWorkspacesBuffer.data : [];

  const isPartialTime =
    (filters.selectedFrom && !filters.selectedTo) || (!filters.selectedFrom && filters.selectedTo);

  const isInitialLoad = useRef(true);

  const fetchHeroWorkspaces = useCallback(
    async (query, currentFilters, currentUserLocation) => {
      try {
        const requestBody = {
          page: 1,
          limit: 10,
          search: query,
          spaceType: currentFilters.spaceType,
          openNow: currentFilters.openNow,
          amenities: currentFilters.amenities.join(','),
          priceRange: currentFilters.priceRange,
          nearby: currentFilters.nearby,
        };

        if (currentFilters.nearby && currentUserLocation) {
          requestBody.lat = currentUserLocation.lat;
          requestBody.lng = currentUserLocation.lng;
        }

        if (currentFilters.nearby) {
          requestBody.maxDistance = NEARBY_CONFIG.DEFAULT_RADIUS_KM;
        }

        if (
          currentFilters.selectedDate &&
          currentFilters.selectedFrom &&
          currentFilters.selectedTo
        ) {
          requestBody.selectedDate = currentFilters.selectedDate;
          requestBody.selectedFrom = currentFilters.selectedFrom;
          requestBody.selectedTo = currentFilters.selectedTo;
        }

        await getAllEntities(requestBody).unwrap();
      } catch (err) {
        toastService.error('Error fetching hero workspaces:', err);
      }
    },
    [getAllEntities]
  );

  const debouncedFetch = React.useMemo(() => {
    return debounce((query, currentFilters, currentUserLocation) => {
      fetchHeroWorkspaces(query, currentFilters, currentUserLocation);
    }, 800);
  }, [fetchHeroWorkspaces]);

  useEffect(() => {
    if (isPartialTime) return;

    if (filters.nearby && !userLocation) return;

    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      fetchHeroWorkspaces(searchTerm, filters, userLocation);
    } else {
      debouncedFetch(searchTerm, filters, userLocation);
    }
  }, [searchTerm, filters, userLocation, fetchHeroWorkspaces, debouncedFetch, isPartialTime]);

  useEffect(() => {
    dispatch(clearAllFilters());
  }, [dispatch]);

  return (
    <section className="relative overflow-hidden pt-[86px] md:pt-16 pb-6">
      <img
        src={slides[0].bg}
        alt="WorkLeisure Hero Background"
        className="absolute inset-0 w-full h-full object-cover brightness-50"
        loading="eager"
        // eslint-disable-next-line react/no-unknown-property
        fetchpriority="high"
        decoding="async"
      />

      <div className="absolute inset-0">
        {slides.map((s, i) =>
          i === 0 ? null : (
            <div
              key={s.bg}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 brightness-50 ${
                i === index ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ backgroundImage: `url(${s.bg})` }}
              aria-hidden
            />
          ),
        )}
      </div>

      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />

      <div className="relative mx-auto max-w-7xl px-6 md:px-9 lg:px-12 xl:px-11">
        <div className="pt-6 md:pt-8">
          <h1 className="text-white font-bold leading-tight text-[26px] md:text-[34px] lg:text-[40px] max-w-6xl px-3">
            {slides[index].line1}
            <br />
            <span className="font-bold">{slides[index].line2}</span>
          </h1>
        </div>

        <div className="mt-6 flex justify-center">
          <div className="w-full max-w-7xl relative">
            <div className="absolute -inset-3 rounded-[34px] bg-emerald-400/10 blur-2xl" />

            <div className="relative">
              <HeroWorkspaceFilter
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filters={filters}
                allAmenities={allAmenities}
                allSpaceTypes={allSpaceTypes}
                clearFilters={clearFilters}
              />
            </div>
          </div>
        </div>

        <div className="mt-10">
          <WorkspaceHeroSlider
            workspaces={sliderWorkspaces}
            selectedDate={filters.selectedDate}
            selectedFrom={filters.selectedFrom}
            selectedTo={filters.selectedTo}
            filters={filters}
            loading={heroWorkspacesBuffer === undefined}
          />
        </div>
      </div>
    </section>
  );
}
