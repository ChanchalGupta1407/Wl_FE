import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fas } from '@fortawesome/free-solid-svg-icons';

import AmenityAndSpaceCard from '../../../components/AmenityAndSpaceCard';
import Header from '../../../components/Header';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import {
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
} from '@services/entityManagerApi';
import { addSpace, removeSpace } from '@/store/slices/entityDataSlice';
import { useGetSpaceMasterDataQuery } from '@/store/services/entityManagerApi';
import ConfirmationModal from '../../../components/ConfirmationModal';
import DashboardHeader from '../../../components/DashboardHeader';
import toastService from '../../../utils/toastService';

const SpaceTypeManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const entityDetails = useSelector((store) => store.entityData.user);
  const { data: masterData, isLoading } = useGetSpaceMasterDataQuery();
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    spaceType: null,
  });
  const [updatedSpaceTypes, setUpdatedSpaceTypes] = useState([]);
  const { entity_id } = useSelector((store) => store.auth.user);
  const [updateEntityDetails, { isSuccess, isError }] = useUpdateEntityDetailsMutation();
  const { data: fetchedResData, refetch } = useGetEntityDetailsQuery(entity_id);

  useEffect(() => {
    if (!entityDetails || !entity_id) {
      navigate('/error');
    }
  }, [entityDetails, entity_id, navigate]);

  useEffect(() => {
    if (!masterData?.data || !fetchedResData?.data) return;

    const requiredSpaceTypesData = fetchedResData?.data?.spacetypes || [];

    const statusMap = new Map(
      requiredSpaceTypesData.map((item) => {
        const spaceTypeId = (typeof item === 'string' && item) || item?.spacetype || item?._id;
        const status = item?.status ?? 'Pending';
        const imageUrl = item?.imageUrl ?? '';
        return [String(spaceTypeId), { status, imageUrl }];
      }),
    );
    const ensureArray = (data) => {
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        return Object.values(data);
      }
      return [];
    };

    const computed = ensureArray(masterData?.data).map((spaceType) => ({
      ...spaceType,
      selected: statusMap.has(String(spaceType._id)),
      status: statusMap.get(String(spaceType._id))?.status ?? 'New',
      imageUrl: statusMap.get(String(spaceType._id))?.imageUrl ?? '',
    }));

    setUpdatedSpaceTypes((prev) => {
      if (!prev || prev.length === 0) return computed;

      return prev.map((item) => {
        const prevItem = prev.find((p) => String(p._id) === String(item._id));
        return prevItem ? { ...item, selected: !!prevItem.selected } : item;
      });
    });
  }, [masterData, fetchedResData]);

  const handleClickSpaceType = (spaceType) => {
    if (spaceType.status === 'Approved' || spaceType.status === 'Pending') {
      setConfirmationModal({
        isOpen: true,
        spaceType,
      });
      return;
    }

    toggleSpaceType(spaceType);
  };

  const handleFinishClick = async () => {
    const spaceTypesToSave = updatedSpaceTypes
      .filter((spaceType) => spaceType.selected)
      .map((spaceType) => ({ spacetype: spaceType._id, imageUrl: spaceType.imageUrl }));

    const body = { spacetypes: spaceTypesToSave };

    try {
      const response = await updateEntityDetails({
        entityID: entity_id,
        body,
      }).unwrap();

      if (response?.data) {
        dispatch({
          type: 'entityData/setEntityDetails',
          payload: response.data,
        });

        // toastService.success("Space Types have been saved!");
        navigate('/entity_manager/Audit', { state: { fromSave: true } });
      }
    } catch (error) {
      toastService.error('Failed to save space types. Please try again later.');
    }
  };

  const toggleSpaceType = (spaceType) => {
    const updatedData = updatedSpaceTypes.map((item) =>
      item._id === spaceType._id
        ? {
            ...item,
            selected: !item.selected,
            status: item.selected ? 'New' : item.status,
          }
        : item,
    );
    setUpdatedSpaceTypes(updatedData);
    // Dispatch based on the new selection state
    if (spaceType.selected) {
      dispatch(removeSpace({ spacetype: spaceType._id }));
    } else {
      dispatch(addSpace({ spacetype: spaceType._id }));
    }
  };

  const handleConfirmRemove = () => {
    if (confirmationModal.spaceType) {
      // Proceed with removing the spaceType
      toggleSpaceType(confirmationModal.spaceType);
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

  if (isLoading || !entityDetails) {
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {updatedSpaceTypes &&
              updatedSpaceTypes.map((spaceType, index) => {
                // Dynamically resolve the FontAwesome icon using the icon name
                let DynamicIcon = null;
                if (spaceType.icon && allFontAwesomeIcons.includes(spaceType.icon)) {
                  const iconKey = Object.keys(fas).find(
                    (key) =>
                      fas[key] &&
                      typeof fas[key] === 'object' &&
                      fas[key].iconName === spaceType.icon,
                  );
                  if (iconKey) {
                    DynamicIcon = fas[iconKey];
                  }
                }
                return (
                  <AmenityAndSpaceCard
                    key={spaceType._id || `${spaceType.title}-${index}`}
                    isAmenitiesOrSpace="spaceTypes"
                    imageUrl={spaceType.imageUrl}
                    icon={DynamicIcon}
                    title={spaceType.title}
                    handleClickAmenityOrSpace={() => handleClickSpaceType(spaceType)}
                    selected={spaceType.selected}
                    status={spaceType.status}
                  />
                );
              })}
          </div>
          <ConfirmationModal
            isOpen={confirmationModal.isOpen}
            onClose={handleCloseModal}
            onConfirm={handleConfirmRemove}
            text={`Are you sure you want to remove this Space Type (${confirmationModal.spaceType?.title})?`}
          />
          <SaveAndNextButton label="Save" navigationHandler={handleFinishClick} />
        </div>
      </div>
    </>
  );
};

export default SpaceTypeManagement;
