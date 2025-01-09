import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';

import AmenityAndSpaceCard from '../../../components/AmenityAndSpaceCard';
import Header from '../../../components/Header';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import { 
  useGetRestaurantDetailsQuery, 
  useUpdateRestaurantDetailsMutation 
} from '../../../services/Restaurant Manager/Restaurants/apiRestaurant';
import {
  addSpace,
  removeSpace,
} from '../../../services/Restaurant Manager/Restaurants/restaurantSlice';
import { 
  useGetSpaceMasterDataQuery 
} from '../../../services/Restaurant Manager/spaceTypes/apiSpaceTypes';
import ConfirmationModal from '../../../components/ConfirmationModal';

const SpaceTypeManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const spaceTypesInStore = useSelector((store) => store.restaurantData.user.spaceTypes) || [];
  const restaurantDetails = useSelector((store) => store.restaurantData.user);
  const { data: masterData, isLoading } = useGetSpaceMasterDataQuery();
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    spaceType: null,
  }); 
  const [updatedSpaceTypes, setUpdatedSpaceTypes] = useState([]);
  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.restaurant_id;
  const [updateRestaurantDetails, { isSuccess, isError }] = useUpdateRestaurantDetailsMutation();
  const { data: fetchedResData, refetch } = useGetRestaurantDetailsQuery(resId);

  useEffect(() => {
    if (!restaurantDetails || !window.localStorage.getItem("auth")) {
      navigate("/error");
    }
  }, [restaurantDetails, navigate]);

  useEffect(() => {
    const requiredSpaceTypesData = fetchedResData?.data?.spacetypes || [];
    const statusMap = new Map(
      requiredSpaceTypesData.map((item) => [item.space_id, item.status])
    );

    const updatedData = masterData?.data?.map((spaceType) => ({
      ...spaceType,
      selected: !!statusMap.has(spaceType._id),
      status: statusMap.get(spaceType._id) || "New",
    }));

    setUpdatedSpaceTypes(updatedData || []);
  }, [masterData, fetchedResData]);

  const handleClickSpaceType = (spaceType) => {
    if (spaceType.status === "Approved" || spaceType.status === "Pending") {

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
      .map((spaceType) => ({
        space_id: spaceType._id,
      }));

    const body = { spacetypes: spaceTypesToSave };

    try {
      await updateRestaurantDetails({
        restaurantID: resId,
        body,
      }).unwrap();
      toast.success("Your changes have been updated!");
    } catch (error) {
      toast.error("Failed to update changes. Please try again later.");
    }
    refetch();
  };

  const toggleSpaceType = (spaceType) => {
    const updatedData = updatedSpaceTypes.map((item) =>
      item._id === spaceType._id
        ? {
            ...item,
            selected: !item.selected,
            status: item.selected ? "New" : item.status,
          }
        : item
    );
    setUpdatedSpaceTypes(updatedData);

    // Dispatch based on the new selection state
    if (spaceType.selected) {
      dispatch(removeSpace(spaceType));
    } else {
      dispatch(addSpace(spaceType));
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

  if (isLoading || !restaurantDetails) {
    return (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen">
      <Header
        title="Space Type Management"
        zIndex={20}
        className="shadow-xl border-b-1 border-t-2 border-r-2"
      />
      <div className="my-4 mx-6">
        <div className="flex justify-center flex-wrap md:flex md:flex-wrap md:justify-start">
          {updatedSpaceTypes &&
            updatedSpaceTypes.map((spaceType) => (
              <AmenityAndSpaceCard
                key={spaceType.title}
                isAmenitiesOrSpace="spaceTypes"
                img={spaceType.logo}
                title={spaceType.title}
                handleClickAmenityOrSpace={() => handleClickSpaceType(spaceType)}
                selected={spaceType.selected}
                status={spaceType.status}
              />
            ))}
        </div>
        <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmRemove}
        text={`Are you sure you want to remove this Space Type (${confirmationModal.spaceType?.title})?`}
      />
        <SaveAndNextButton
          label={restaurantDetails?.owner?.isNewUser ? "Save and Next" : "Save"}
          navigationHandler={handleFinishClick}
          type=""
        />
      </div>
      <ToastContainer />
      
    </div>
  );
};

export default SpaceTypeManagement;
