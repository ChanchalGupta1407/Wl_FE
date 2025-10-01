import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import EntityManagerAmenityCard from './EntityManagerAmenityCard';
import ConfirmationModal from '../../../components/ConfirmationModal';
import DashboardHeader from '../../../components/DashboardHeader';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import {
  useGetAmenityMasterDataQuery,
  useGetEntityDetailsQuery,
  useAddRemoveAmenityMutation,
  useUploadDocumentMutation,
} from '@services/entityManagerApi';
import toastService from '../../../utils/toastService';

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [availableAmenities, setAvailableAmenities] = useState([]);
  const [selectedAmenitiesForSave, setSelectedAmenitiesForSave] = useState([]); // New state for amenities to be saved
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    amenity: null,
  });

  const { entity_id } = useSelector((store) => store.auth?.user || {});
  const { ...auth } = useSelector((store) => store.auth || {});

  const { data: masterData, isLoading: masterLoading } = useGetAmenityMasterDataQuery();
  const {
    data: fetchedResData = {},
    isLoading: isEntityDetailsLoading,
    refetch,
  } = useGetEntityDetailsQuery({
    id: entity_id,
  });
  const [addRemoveAmenity, { isLoading: isUpdatingAmenity }] = useAddRemoveAmenityMutation();
  const [uploadFile, { isLoading: isUploadingFile }] = useUploadDocumentMutation();

  useEffect(() => {
    if (!masterData?.data || !fetchedResData?.data) return;

    const savedAmenityIds = new Set(
      (fetchedResData.data.amenities || [])
        .map(
          (item) =>
            (typeof item === 'string' && item) || item?.amenity || item?._id || item?.amenity?._id,
        )
        .filter(Boolean), // Filter out any null/undefined IDs
    );

    const ensureArray = (data) => {
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        return Object.values(data);
      }
      return [];
    };

    const masterAmenities = ensureArray(masterData?.data?.masterData);

    // Filter out amenities that are already saved to the entity
    const filteredAvailableAmenities = masterAmenities.filter(
      (amenity) => !savedAmenityIds.has(String(amenity._id)),
    );

    setAvailableAmenities(
      filteredAvailableAmenities.map((amenity) => ({ ...amenity, selected: false })),
    );
    // Initialize selectedAmenitiesForSave based on what's currently available and not saved
    setSelectedAmenitiesForSave([]);
  }, [masterData, fetchedResData]);

  const toggleAmenitySelection = (amenity) => {
    setAvailableAmenities((prev) =>
      prev.map((item) => (item._id === amenity._id ? { ...item, selected: !item.selected } : item)),
    );

    setSelectedAmenitiesForSave((prev) => {
      if (amenity.selected) {
        // If it was selected, remove it from selectedAmenitiesForSave
        return prev.filter((item) => item._id !== amenity._id);
      } else {
        // If it was not selected, add it to selectedAmenitiesForSave
        return [...prev, { ...amenity, selected: true }];
      }
    });
  };

  const handleClickAmenity = (amenity) => {
    // For available amenities, we just toggle selection
    toggleAmenitySelection(amenity);
  };

  const handleConfirmRemove = async () => {
    const amenityToRemove = confirmationModal.amenity;
    if (!amenityToRemove) return;

    try {
      await addRemoveAmenity({
        entityId: entity_id,
        amenityId: amenityToRemove._id,
      }).unwrap();
      toastService.success('Amenity removed successfully!');
      refetch(); // Refetch entity details to update both sections
    } catch (error) {
      toastService.error('Failed to remove amenity. Please try again later.');
    }
    setConfirmationModal({ isOpen: false, amenity: null });
  };

  const handleCloseModal = () => {
    setConfirmationModal({ isOpen: false, amenity: null });
  };
  const handleNextClick = async () => {
    if (selectedAmenitiesForSave.length === 0) {
      navigate('/entity_manager/Audit', { state: { fromSave: true } });
      return;
    }

    try {
      // Process all selected amenities
      const promises = selectedAmenitiesForSave.map((amenity) =>
        addRemoveAmenity({
          entityId: entity_id,
          amenityId: amenity._id,
        }).unwrap(),
      );
      await Promise.all(promises);

      toastService.success('Amenities saved successfully!');
      refetch(); // Refetch entity details to update both sections
      navigate('/entity_manager/Audit', { state: { fromSave: true } });
    } catch (error) {
      toastService.error('Failed to save amenities. Please try again later.');
    }
  };

  const handleFileUpload = async (file, amenity) => {
    try {
      const fileUrl = await uploadFile({
        file,
        amenityId: amenity._id,
      }).unwrap();
      toastService.success('File uploaded successfully!');

      const updatedData = availableAmenities.map((item) =>
        item._id === amenity._id ? { ...item, imageUrl: fileUrl.url } : item,
      );
      setAvailableAmenities(updatedData);
    } catch (error) {
      console.error('Upload failed:', error);
      toastService.error('Image upload failed. Please try again.');
    }
  };

  const isPageLoading =
    masterLoading || isEntityDetailsLoading || isUpdatingAmenity || isUploadingFile;

  if (isPageLoading || !fetchedResData?.data || !masterData?.data) {
    return (
      <div className="h-screen w-full flex justify-center items-center">
        <img
          src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/loading_eiuxlx.gif"
          alt="loading"
        />
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Amenities" />
      <div className="w-full h-full min-h-screen bg-gray-100 p-3 lg:p-6">
        {auth?.user?.isNewUser && (
          <button
            className="text-lg text hover:underline font-semibold mb-4"
            onClick={() => navigate(-1)}
          >
            {'< '} Back
          </button>
        )}

        {/* Available Amenities Section */}
        <h2 className="text-xl font-bold mb-4">Available Amenities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {availableAmenities.map((amenity, index) => {
            const uniqueKey = `${amenity._id || 'new'}-${index}`;
            return (
              <EntityManagerAmenityCard
                key={uniqueKey}
                imageUrl={amenity.imageUrl}
                icon={amenity.icon}
                title={amenity.value}
                masterDataDescription={amenity.description}
                handleClickAmenityOrSpace={() => handleClickAmenity(amenity)}
                selected={amenity.selected} // This will now reflect the temporary selection for saving
                status={amenity.status}
                id={amenity._id}
              ></EntityManagerAmenityCard>
            );
          })}
        </div>

        {/* Added Amenities Section */}
        <SaveAndNextButton
          label="Save"
          navigationHandler={handleNextClick}
          disabled={isPageLoading}
        />

        <h2 className="text-xl font-bold mb-4 mt-8">Added Amenities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {(fetchedResData.data.amenities || []).map((item, index) => {
            const amenity = item.amenity || item; // Handle cases where amenity might be nested
            const masterAmenity = masterData?.data?.masterData?.find(
              (masterItem) =>
                String(masterItem._id) === String(amenity._id) ||
                String(masterItem._id) === String(amenity.amenity),
            );
            const uniqueKey = `${amenity._id || 'new'}-${index}`;
            return (
              <EntityManagerAmenityCard
                key={uniqueKey}
                imageUrl={item.imageUrl || amenity.imageUrl}
                icon={masterAmenity?.icon || amenity.icon}
                title={masterAmenity?.value || amenity.value}
                masterDataDescription={masterAmenity?.description || amenity.description}
                // For added amenities, we might want a different click handler or no handler
                // For now, let's make it non-clickable or show a confirmation for removal
                handleClickAmenityOrSpace={() =>
                  setConfirmationModal({
                    isOpen: true,
                    amenity: masterAmenity,
                  })
                }
                selected={true} // Always true for added amenities
                status={item.status || 'Approved'} // Assuming added means approved or pending
                id={amenity._id}
              >
                {/* No file upload for already added amenities here */}
              </EntityManagerAmenityCard>
            );
          })}{' '}
        </div>

        <ConfirmationModal
          isOpen={confirmationModal.isOpen}
          onClose={handleCloseModal}
          onConfirm={handleConfirmRemove}
          text={`Are you sure you want to remove this Amenity Type (${confirmationModal.amenity?.value || 'this amenity'})?`}
        />
      </div>
    </>
  );
};

export default AmenitiesManagement;
