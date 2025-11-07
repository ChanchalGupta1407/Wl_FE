import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetAllEntityDataMutation } from '../../store/services/bookingApi';
import { useGetAmenitiesQuery } from '../../store/services/masterDataApi'; // Import useGetAmenitiesQuery
import toastService from '../../utils/toastService';
import { debounce } from '../../utils/helperFunctions';
import WorkspaceFilter from './WorkspaceFilter'; // Import the new filter component
import WorkspaceList from './WorkspaceList'; // Import the new list component
import {
  setSpaceType,
  setOpenNow,
  addAmenity,
  removeAmenity,
  setPriceRange,
  clearAllFilters,
  setFilters,
} from '../../store/slices/workspaceFilterSlice';
import SEO from '../../components/common/SEO';

const WorkspaceListingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [itemPerPage] = useState(10);
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const filters = useSelector((state) => state.workspaceFilter);

  // ✅ Fetch data from API
  const [getAllEntities, { data: entitiesData, isLoading, isError }] =
    useGetAllEntityDataMutation();

  // Fetch all amenities
  const { data: amenitiesData, isLoading: isLoadingAmenities } = useGetAmenitiesQuery();

  const allAmenities = amenitiesData?.masterData?.map((amenity) => amenity.value) || [];

  // Debounced fetch
  const debouncedFetch = useCallback(
    debounce(async (query, currentFilters) => {
      try {
        await getAllEntities({
          page,
          limit: itemPerPage,
          search: query,
          spaceType: currentFilters.spaceType,
          openNow: currentFilters.openNow,
          amenities: currentFilters.amenities.join(','), // Send as comma-separated string
          priceRange: currentFilters.priceRange,
        });
        console.log('entitiesData after getAllEntities:', entitiesData);
      } catch (error) {
        console.error('Error fetching entities:', error);
      }
    }, 1000),
    [page, itemPerPage],
  );

  // Trigger API call only after user stops typing or filters change
  useEffect(() => {
    debouncedFetch(searchTerm, filters);
  }, [searchTerm, filters, debouncedFetch]);

  // Add error handling for the API call
  useEffect(() => {
    if (isError) {
      console.error('Error fetching workspaces:', isError);
      toastService.error('Failed to load workspaces. Please try again later.');
    }
  }, [isError]);

  // Refetch function to be used elsewhere if needed
  const refetch = async () => {
    try {
      await getAllEntities({
        page,
        limit: itemPerPage,
        search: searchTerm,
        spaceType: filters.spaceType,
        openNow: filters.openNow,
        amenities: filters.amenities.join(','),
        priceRange: filters.priceRange,
      });
    } catch (error) {
      console.error('Error refetching data:', error);
    }
  };

  const handleClearFilters = () => {
    dispatch(clearAllFilters());
  };

  const handleSetFilters = (newFilters) => {
    dispatch(setFilters(newFilters));
  };

  const checkPriceRange = (workspace, range) => {
    const hourlyPrice = workspace.pricePerHour || 0;
    if (hourlyPrice === 0) return false;

    switch (range) {
      case 'under15':
        return hourlyPrice < 1500;
      case '15to25':
        return hourlyPrice >= 1500 && hourlyPrice <= 2500;
      case 'over25':
        return hourlyPrice > 2500;
      default:
        return true;
    }
  };

  const handleBack = () => navigate(-1);

  // Render Stars with proper rating
  const renderStars = (rating) => {
    const rounded = Math.round(rating || 0);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rounded ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (isLoading || isLoadingAmenities)
    return <div className="flex justify-center items-center h-64">Loading workspaces...</div>;

  if (isError)
    return (
      <div className="text-center p-4 text-red-500">
        Error loading workspaces.
        <button
          onClick={refetch}
          className="ml-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Retry
        </button>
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
      <WorkspaceFilter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filters={filters}
        setFilters={handleSetFilters}
        allAmenities={allAmenities}
        clearFilters={handleClearFilters}
        handleBack={handleBack} // Pass handleBack to filter if needed in header
        filteredWorkspacesCount={entitiesData?.pagination?.total || 0} // Pass total count from API
      />
      <WorkspaceList
        filteredWorkspaces={entitiesData?.data || []}
        entitiesData={entitiesData}
        page={page}
        itemPerPage={itemPerPage}
        setPage={setPage}
        renderStars={renderStars}
      />
    </div>
  );
};

export default WorkspaceListingPage;
