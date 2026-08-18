import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { useSelector, useDispatch } from 'react-redux';
import { useGetAllEntityDataMutation } from '../../store/services/bookingApi';
import { useGetAmenitiesQuery, useGetSpaceTypesQuery, useGetActiveServiceLocationsQuery } from '../../store/services/masterDataApi';
import { useGetPublicPromoCodesQuery } from '../../store/services/promoCodeApi';
import toastService from '../../utils/toastService';
import { debounce } from '../../utils/helperFunctions';
import WorkspaceFilter from './WorkspaceFilter'; // Import the new filter component
import WorkspaceList from './WorkspaceList'; // Import the new list component
import { clearAllFilters, setFilters } from '../../store/slices/workspaceFilterSlice';
import SEO from '../../components/common/SEO';
import Footer from '../../components/Footer';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import WorkspaceSkeleton from '../../components/skeletons/WorkspaceSkeleton';
import ComingSoon from '../../pages/ComingSoon';
import Button from '../../components/common/Button';
import NEARBY_CONFIG from '../../config/nearbyConfig';
import { useAdaptiveLimit } from '../../hooks/useAdaptiveLimit';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';

const WorkspaceListingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [isFilterCollapsed, setIsFilterCollapsed] = useState(false);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const filters = useSelector((state) => state.workspaceFilter);
  const [workspacesBuffer, setWorkspacesBuffer] = useState(undefined);
  const [hasMore, setHasMore] = useState(true);

  const itemPerPage = useAdaptiveLimit({ mobileLimit: 5, desktopLimit: 12 });

  // ✅ Fetch data from API
  const [getAllEntities, { data: entitiesData, isLoading, isError, error }] =
    useGetAllEntityDataMutation();

  const { page, setPage, observerTarget } = useInfiniteScroll({
    hasMore,
    isLoading,
  });

  // Keep the buffer in sync with the latest successful result (Append logic)
  useEffect(() => {
    if (entitiesData) {
      setWorkspacesBuffer((prev) => {
        if (page === 1) return entitiesData;

        // Prevent duplicates
        const existingIds = new Set(prev?.data?.map((w) => w._id) || []);
        const newData = (entitiesData.data || []).filter((w) => !existingIds.has(w._id));

        return {
          ...entitiesData,
          data: [...(prev?.data || []), ...newData],
        };
      });
    }
  }, [entitiesData, page]);

  // Derived state for hasMore to avoid side effects inside setWorkspacesBuffer
  useEffect(() => {
    if (workspacesBuffer) {
      const totalItems = workspacesBuffer.pagination?.total || 0;
      const currentItems = workspacesBuffer.data?.length || 0;
      // Safeguard against infinite loops if backend returns empty unexpectedly
      const fetchedEmptyPage = page > 1 && entitiesData?.data?.length === 0;
      setHasMore(currentItems < totalItems && !fetchedEmptyPage);
    }
  }, [workspacesBuffer, entitiesData, page]);

  // Fetch all amenities and space types
  const { data: amenitiesData, isLoading: isLoadingAmenities } = useGetAmenitiesQuery();
  const { data: spaceTypesData, isLoading: isLoadingSpaceTypes } = useGetSpaceTypesQuery();
  
  // Fetch all promo codes once to avoid N+1 queries in the list
  const { data: allPromoCodesData } = useGetPublicPromoCodesQuery();
  const allPromoCodes = allPromoCodesData?.data || [];

  const allAmenities = amenitiesData?.masterData?.map((amenity) => amenity.value) || [];
  const allSpaceTypes = spaceTypesData?.masterData?.map((spaceType) => spaceType.value) || [];

  const { data: activeLocationsData } = useGetActiveServiceLocationsQuery();
  const isCityActive = React.useMemo(() => {
    if (!filters.selectedCity || !activeLocationsData?.data) return true; // Default to true if no city or data
    return activeLocationsData.data.some(
      (loc) => loc.city.toLowerCase() === filters.selectedCity.toLowerCase()
    );
  }, [filters.selectedCity, activeLocationsData]);

  // Extracted fetch logic
  const fetchWorkspaces = React.useCallback(
    async (query, currentFilters, currentUserLocation, currentPage, currentLimit) => {
      try {
        const requestBody = {
          page: currentPage,
          limit: currentLimit,
          search: query,
          spaceType: currentFilters.spaceType,
          openNow: currentFilters.openNow,
          amenities: currentFilters.amenities.join(','),
          priceRange: currentFilters.priceRange,
          nearby: currentFilters.nearby,
          city: currentFilters.selectedCity,
          workspaceCategory: currentFilters.workspaceCategory || '',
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
      } catch (error) {
        // Silent error for fetch, handle via isError UI
      }
    },
    [getAllEntities]
  );

  // Debounced fetch for filters/search
  const debouncedFetch = React.useMemo(() => {
    return debounce((...args) => {
      fetchWorkspaces(...args);
      setIsDebouncing(false);
    }, 500);
  }, [fetchWorkspaces]);

  // Track initial load
  const isInitialLoad = React.useRef(true);

  // Effect for filters/search changes
  useEffect(() => {
    setPage(1);
    setWorkspacesBuffer(undefined);

    if (isInitialLoad.current) {
      if (isCityActive) {
        fetchWorkspaces(searchTerm, filters, userLocation, 1, itemPerPage);
      }
      isInitialLoad.current = false;
    } else {
      setIsDebouncing(true);
      if (isCityActive) {
        debouncedFetch(searchTerm, filters, userLocation, 1, itemPerPage);
      } else {
        setIsDebouncing(false);
        setWorkspacesBuffer({ data: [], pagination: { total: 0 } });
      }
    }
  }, [searchTerm, filters, userLocation, itemPerPage, isCityActive]);

  // Effect for page increment (Infinite Scroll)
  useEffect(() => {
    if (page > 1) {
      fetchWorkspaces(searchTerm, filters, userLocation, page, itemPerPage);
    }
  }, [page]);

  // Intersection Observer is managed by useInfiniteScroll hook, 
  // so we removed the duplicate manual observer setup here.

  useEffect(() => {
    if (!filters.nearby) {
      setUserLocation(null);
    }
  }, [filters.nearby]);

  // Get user location if nearby filter is active
  useEffect(() => {
    if (filters.nearby) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            toastService.error('Error getting location:', error);
            toastService.error('Unable to get your location. Please enable location services.');
          },
        );
      } else {
        toastService.error('Geolocation is not supported by this browser.');
      }
    }
  }, [filters.nearby]);

  // Add error handling for the API call
  useEffect(() => {
    if (isError) {
      console.error('Error fetching workspaces:', isError);
      toastService.error('Failed to load workspaces. Please try again later.');
    }
  }, [error]);

  // Refetch function to be used elsewhere if needed
  const refetch = async () => {
    try {
      const requestBody = {
        page,
        limit: itemPerPage,
        search: searchTerm,
        spaceType: filters.spaceType,
        openNow: filters.openNow,
        amenities: filters.amenities.join(','),
        priceRange: filters.priceRange,
        nearby: filters.nearby,
        selectedDate: filters.selectedDate,
        selectedFrom: filters.selectedFrom,
        selectedTo: filters.selectedTo,
        city: filters.selectedCity,
        workspaceCategory: filters.workspaceCategory || '',
      };

      // Add location data if nearby filter is active and we have user location
      if (filters.nearby && userLocation) {
        requestBody.lat = userLocation.lat;
        requestBody.lng = userLocation.lng;
      }

      await getAllEntities(requestBody);
    } catch (error) {
      toastService.error('Error refetching data:', error);
    }
  };

  const handleClearFilters = () => {
    dispatch(clearAllFilters());
  };

  const handleSetFilters = (newFilters) => {
    dispatch(setFilters(newFilters));
  };

  const handleBack = () => navigate(-1);

  // Render Stars with proper rating
  const renderStars = (rating) => {
    const rounded = Math.round(rating || 0);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            name="StarFilled"
            className={`w-4 h-4 ${
              star <= rounded ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };
  if (isError)
    return (
      <div className="text-center p-4 text-red-500">
        Error loading workspaces.
        <Button
          onClick={refetch}
          className="ml-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          title="Retry"
        >
          Retry
        </Button>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="WorkLeisure | Redefining Remote Work Experience"
        description="WorkLeisure transforms cafes & spaces into work-friendly venues. High-speed Wi-Fi, comfort & community for remote professionals in Jaipur."
        keywords="coworking Jaipur, cafe workspace, WorkLeisure, remote work cafes, work from cafe Jaipur"
        canonical="https://workleisure.in/workspace"
      />
      <div
        className={`sticky top-14 sm:top-16 z-20 bg-gray-50 transition-all duration-300 ${isFilterCollapsed ? 'shadow-md' : ''}`}
      >
        <WorkspaceFilter
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filters={filters}
          setFilters={handleSetFilters}
          allAmenities={allAmenities}
          allSpaceTypes={allSpaceTypes}
          clearFilters={handleClearFilters}
          handleBack={handleBack}
          filteredWorkspacesCount={entitiesData?.pagination?.total || 0}
          isCollapsed={isFilterCollapsed}
          onToggleCollapse={() => setIsFilterCollapsed(!isFilterCollapsed)}
        />
      </div>
      {workspacesBuffer === undefined || isLoadingAmenities || isLoadingSpaceTypes ? (
        <div className="max-w-7xl mx-auto px-4 py-2 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {Array.from({ length: 6 }).map((_, i) => (
              <WorkspaceSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : !isCityActive ? (
        <div className="flex-1 w-full flex items-center justify-center -mt-20">
          <ComingSoon />
        </div>
      ) : (
        <div className="relative">
          {/* Loading Overlay when filters change */}
          {((isLoading && page === 1) || isDebouncing) && (
            <div className="absolute inset-0 z-10 flex items-start justify-center pt-20">
              <LoadingIndicator />
            </div>
          )}
          
          <div className={`transition-opacity duration-300 ${((isLoading && page === 1) || isDebouncing) ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
            <WorkspaceList
            filteredWorkspaces={workspacesBuffer?.data || []}
            entitiesData={workspacesBuffer}
            page={page}
            itemPerPage={itemPerPage}
            setPage={setPage}
            renderStars={renderStars}
            selectedDate={filters.selectedDate}
            selectedFrom={filters.selectedFrom}
            selectedTo={filters.selectedTo}
            filters={filters}
            allPromoCodes={allPromoCodes}
            infiniteScroll={true}
            onClearFilters={handleClearFilters}
          />
          
          {/* Skeletons when fetching more */}
          {isLoading && page > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto px-4 mb-10">
              {Array.from({ length: 3 }).map((_, i) => (
                <WorkspaceSkeleton key={`scroll-loading-${i}`} />
              ))}
            </div>
          )}

          {/* Infinite Scroll Trigger */}
          <div 
            ref={observerTarget} 
            className="h-10 flex items-center justify-center w-full mb-10"
          >
            {!hasMore && workspacesBuffer?.data?.length > 0 && (
              <p className="text-gray-400 text-sm font-medium">You've reached the end of the list</p>
            )}
          </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default WorkspaceListingPage;
