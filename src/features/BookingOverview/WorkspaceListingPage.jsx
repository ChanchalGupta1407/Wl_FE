import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { useSelector, useDispatch } from 'react-redux';
import { useGetAllEntityDataMutation } from '../../store/services/bookingApi';
import { useGetAmenitiesQuery, useGetSpaceTypesQuery } from '../../store/services/masterDataApi'; // Import useGetAmenitiesQuery
import toastService from '../../utils/toastService';
import { debounce } from '../../utils/helperFunctions';
import WorkspaceFilter from './WorkspaceFilter'; // Import the new filter component
import WorkspaceList from './WorkspaceList'; // Import the new list component
import { clearAllFilters, setFilters } from '../../store/slices/workspaceFilterSlice';
import SEO from '../../components/common/SEO';
import Footer from '../../components/Footer';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import WorkspaceSkeleton from '../../components/skeletons/WorkspaceSkeleton';
import Button from '../../components/common/Button';
import NEARBY_CONFIG from '../../config/nearbyConfig';
import { useAdaptiveLimit } from '../../hooks/useAdaptiveLimit';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';

const WorkspaceListingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [isFilterCollapsed, setIsFilterCollapsed] = useState(false);
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const filters = useSelector((state) => state.workspaceFilter);
  const [workspacesBuffer, setWorkspacesBuffer] = useState(undefined);
  const [hasMore, setHasMore] = useState(true);

  const itemPerPage = useAdaptiveLimit({ mobileLimit: 5, desktopLimit: 9 });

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
      const totalItems = entitiesData.pagination?.total || 0;
      
      setWorkspacesBuffer((prev) => {
        if (page === 1) return entitiesData;

        // Prevent duplicates
        const existingIds = new Set(prev?.data?.map((w) => w._id) || []);
        const newData = (entitiesData.data || []).filter((w) => !existingIds.has(w._id));

        const updatedData = {
          ...entitiesData,
          data: [...(prev?.data || []), ...newData],
        };

        setHasMore(updatedData.data.length < totalItems);
        return updatedData;
      });
      
      if (page === 1) {
        setHasMore((entitiesData.data || []).length < totalItems);
      }
    }
  }, [entitiesData, page]);

  // Fetch all amenities
  const { data: amenitiesData, isLoading: isLoadingAmenities } = useGetAmenitiesQuery();
  const { data: spaceTypesData, isLoading: isLoadingSpaceTypes } = useGetSpaceTypesQuery();

  const allAmenities = amenitiesData?.masterData?.map((amenity) => amenity.value) || [];
  const allSpaceTypes = spaceTypesData?.masterData?.map((spaceType) => spaceType.value) || [];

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
    }, 800);
  }, [fetchWorkspaces]);

  // Track initial load
  const isInitialLoad = React.useRef(true);

  // Effect for filters/search changes
  useEffect(() => {
    setPage(1); // Reset page immediately on filter/search change
    
    if (isInitialLoad.current) {
      fetchWorkspaces(searchTerm, filters, userLocation, 1, itemPerPage);
      isInitialLoad.current = false;
    } else {
      debouncedFetch(searchTerm, filters, userLocation, 1, itemPerPage);
    }
  }, [searchTerm, filters, userLocation, itemPerPage]);

  // Effect for page increment (Infinite Scroll)
  useEffect(() => {
    if (page > 1) {
      fetchWorkspaces(searchTerm, filters, userLocation, page, itemPerPage);
    }
  }, [page]);

  // Intersection Observer setup
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [hasMore, isLoading]);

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

  useEffect(() => {
    dispatch(clearAllFilters());
  }, []);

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
      {workspacesBuffer === undefined || (isLoading && page === 1) || isLoadingAmenities || isLoadingSpaceTypes ? (
        <div className="max-w-7xl mx-auto px-4 py-2 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {Array.from({ length: 6 }).map((_, i) => (
              <WorkspaceSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : (
        <>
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
            infiniteScroll={true}
          />
          
          {/* Infinite Scroll Trigger */}
          <div 
            ref={observerTarget} 
            className="h-20 flex items-center justify-center w-full mb-10"
          >
            {isLoading && page > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto px-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <WorkspaceSkeleton key={`scroll-loading-${i}`} />
                ))}
              </div>
            )}
            {!hasMore && workspacesBuffer?.data?.length > 0 && (
              <p className="text-gray-400 text-sm font-medium">You've reached the end of the list</p>
            )}
          </div>
        </>
      )}
      <Footer />
    </div>
  );
};

export default WorkspaceListingPage;
