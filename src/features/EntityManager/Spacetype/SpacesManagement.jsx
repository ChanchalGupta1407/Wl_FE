import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fas } from '@fortawesome/free-solid-svg-icons';

import EntityManagerSpaceCard from './EntityManagerSpaceCard';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import {
  useGetEntityDetailsQuery,
  useAddRemoveSpaceTypeMutation,
} from '@services/entityManagerApi';
import { useGetSpaceMasterDataQuery } from '@/store/services/entityManagerApi';
import ConfirmationModal from '../../../components/ConfirmationModal';
import DashboardHeader from '../../../components/DashboardHeader';
import toastService from '../../../utils/toastService';

const SpaceTypeManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: masterData, isLoading } = useGetSpaceMasterDataQuery();
  const [availableSpaceTypes, setAvailableSpaceTypes] = useState([]);
  const [selectedSpaceTypesForSave, setSelectedSpaceTypesForSave] = useState([]); // New state for space types to be saved
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    spaceType: null,
  });
  const { entity_id } = useSelector((store) => store.auth.user);
  const [addRemoveSpaceType, { isLoading: isUpdatingSpaceType }] = useAddRemoveSpaceTypeMutation();
  const {
    data: fetchedResData = {},
    isLoading: isEntityDetailsLoading,
    refetch,
  } = useGetEntityDetailsQuery({ id: entity_id });

  useEffect(() => {
    if (!masterData?.masterData || !fetchedResData?.data) return;

    const savedSpaceTypeIds = new Set(
      (fetchedResData.data.spacetypes || [])
        .map((item) => (typeof item === 'string' && item) || item?.spacetype || item?._id)
        .filter(Boolean), // Filter out any null/undefined IDs
    );

    const ensureArray = (data) => {
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        return Object.values(data);
      }
      return [];
    };

    const masterSpaceTypes = ensureArray(masterData?.masterData);

    // Filter out space types that are already saved to the entity
    const filteredAvailableSpaceTypes = masterSpaceTypes.filter(
      (spaceType) => !savedSpaceTypeIds.has(String(spaceType._id)),
    );

    setAvailableSpaceTypes(
      filteredAvailableSpaceTypes.map((spaceType) => ({ ...spaceType, selected: false })),
    );
    setSelectedSpaceTypesForSave([]);
  }, [masterData, fetchedResData]);

  const handleClickSpaceType = (spaceType) => {
    // For available space types, we just toggle selection
    toggleSpaceType(spaceType);
  };

  const handleFinishClick = async () => {
    if (selectedSpaceTypesForSave.length === 0) {
      navigate('/entity_manager/Audit', { state: { fromSave: true } });
      return;
    }

    try {
      // Process all selected space types
      const promises = selectedSpaceTypesForSave.map((spaceType) =>
        addRemoveSpaceType({
          entityId: entity_id,
          spaceTypeId: spaceType._id,
        }).unwrap(),
      );
      await Promise.all(promises);

      toastService.success('Space Types saved successfully!');
      refetch(); // Refetch entity details to update both sections
      navigate('/entity_manager/Audit', { state: { fromSave: true } });
    } catch (error) {
      toastService.error('Failed to save space types. Please try again later.');
    }
  };

  const toggleSpaceType = (spaceType) => {
    setAvailableSpaceTypes((prev) =>
      prev.map((item) =>
        item._id === spaceType._id ? { ...item, selected: !item.selected } : item,
      ),
    );

    setSelectedSpaceTypesForSave((prev) => {
      if (spaceType.selected) {
        // If it was selected, remove it from selectedSpaceTypesForSave
        return prev.filter((item) => item._id !== spaceType._id);
      } else {
        // If it was not selected, add it to selectedSpaceTypesForSave
        return [...prev, { ...spaceType, selected: true }];
      }
    });
  };

  const handleConfirmRemove = async () => {
    const spaceTypeToRemove = confirmationModal.spaceType;
    if (!spaceTypeToRemove) return;

    try {
      await addRemoveSpaceType({
        entityId: entity_id,
        spaceTypeId: spaceTypeToRemove._id,
      }).unwrap();
      toastService.success('Space Type removed successfully!');
      refetch(); // Refetch entity details to update both sections
    } catch (error) {
      toastService.error('Failed to remove space type. Please try again later.');
    }
    setConfirmationModal({ isOpen: false, spaceType: null });
  };

  const handleCloseModal = () => {
    setConfirmationModal({ isOpen: false, spaceType: null });
  };

  // List of all FontAwesome icon names
  const allFontAwesomeIcons = Object.keys(fas)
    .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
    .map((key) => fas[key].iconName);

  if (
    isLoading ||
    isEntityDetailsLoading ||
    isUpdatingSpaceType ||
    !fetchedResData?.data ||
    !masterData?.masterData
  ) {
    return (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Space Types" />

      <div className="w-full min-h-screen p-6">
        <div>
          {/* Available Space Types Section */}
          <h2 className="text-xl font-bold mb-4">Available Space Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {availableSpaceTypes.map((spaceType, index) => {
              const uniqueKey = `${spaceType._id || 'new'}-${index}`;
              return (
                <EntityManagerSpaceCard
                  key={uniqueKey}
                  imageUrl={spaceType.imageUrl}
                  icon={spaceType.icon}
                  title={spaceType.value}
                  masterDataDescription={spaceType.description}
                  handleClickAmenityOrSpace={() => handleClickSpaceType(spaceType)}
                  selected={spaceType.selected} // This will now reflect the temporary selection for saving
                  status={spaceType.status}
                  id={spaceType._id}
                />
              );
            })}
          </div>

          <SaveAndNextButton label="Save" navigationHandler={handleFinishClick} />

          {/* Added Space Types Section */}
          <h2 className="text-xl font-bold mb-4 mt-8">Added Space Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {(fetchedResData.data.spacetypes || []).map((item, index) => {
              const spaceType = item.spacetype || item; // Handle cases where spaceType might be nested
              const masterSpaceType = masterData?.masterData?.find(
                (masterItem) =>
                  String(masterItem._id) === String(spaceType._id) ||
                  String(masterItem._id) === String(spaceType.spacetype),
              );
              const uniqueKey = `${spaceType._id || 'new'}-${index}`;
              return (
                <EntityManagerSpaceCard
                  key={uniqueKey}
                  imageUrl={item.imageUrl || spaceType.imageUrl}
                  icon={masterSpaceType?.icon || spaceType.icon}
                  title={masterSpaceType?.value || spaceType.value || spaceType.title}
                  masterDataDescription={masterSpaceType?.description || spaceType.description}
                  // For added space types, we might want a different click handler or no handler
                  handleClickAmenityOrSpace={() =>
                    setConfirmationModal({
                      isOpen: true,
                      spaceType: spaceType,
                    })
                  }
                  selected={true} // Always true for added space types
                  status={item.status || 'Approved'} // Assuming added means approved or pending
                  id={spaceType._id}
                />
              );
            })}
          </div>
          <ConfirmationModal
            isOpen={confirmationModal.isOpen}
            onClose={handleCloseModal}
            onConfirm={handleConfirmRemove}
            text={`Are you sure you want to remove this Space Type (${confirmationModal.spaceType?.title || confirmationModal.spaceType?.value || 'this space type'})?`}
          />
        </div>
      </div>
    </>
  );
};

export default SpaceTypeManagement;
