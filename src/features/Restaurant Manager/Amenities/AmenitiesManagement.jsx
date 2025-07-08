import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";

import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import ConfirmationModal from "../../../components/ConfirmationModal";
import Header from "../../../components/Header";
import SaveAndNextButton from "../../../components/SaveAndNextButton";
import { useGetAmenityMasterDataQuery } from "../../../services/Entity Manager/amenity/apiAmenity";
import {
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
} from "../../../services/Entity Manager/Entity/apiEntity";
import {
  addAmenity,
  removeAmenity,
} from "../../../services/Entity Manager/Entity/entitySlice";
import DashboardHeader from "../../../components/DashboardHeader";

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [updatedAmenities, setUpdatedAmenities] = useState([]);
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    amenity: null,
  });
  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.entity_id;
  const entityDetails = useSelector((store) => store.entityData.user);
  const { data: masterData, isLoading } = useGetAmenityMasterDataQuery();
  const { data: fetchedResData, refetch } = useGetEntityDetailsQuery(resId);
  const [updateEntityDetails, { isSuccess, isError }] =
    useUpdateEntityDetailsMutation();

  const amenitiesInStore =
    useSelector((store) => store.entityData.user.amenities) || [];

  useEffect(() => {
    if (!entityDetails || !window.localStorage.getItem("auth")) {
      navigate("/error");
    }
  }, [entityDetails, navigate]);

  useEffect(() => {
    const requiredAmenitiesData = fetchedResData?.data?.amenities || [];
    const statusMap = new Map(
      requiredAmenitiesData.map((item) => [item.amenity_id, item.status])
    );

    const updatedData = masterData?.data?.map((amenity) => ({
      ...amenity,
      selected: !!statusMap.has(amenity._id),
      status: statusMap.get(amenity._id) || "New",
    }));

    setUpdatedAmenities(updatedData || []);
  }, [masterData, fetchedResData]);

  const handleClickAmenity = (amenity) => {
    if (amenity.status === "Approved" || amenity.status === "Pending") {
      setConfirmationModal({
        isOpen: true,
        amenity,
      });
      return;
    }

    toggleAmenitySelection(amenity);
  };

  const handleNextClick = async () => {
    const amenitiesToSave = updatedAmenities
      .filter((amenity) => amenity.selected)
      .map((amenity) => ({
        amenity_id: amenity._id,
      }));

    const body = { amenities: amenitiesToSave };

    try {
      await updateEntityDetails({
        entityID: resId,
        body,
      }).unwrap();
      toast.success("Your changes have been updated!");
    } catch (error) {
      toast.error("Failed to update changes. Please try again later.");
    }
    refetch();
    if (entityDetails?.owner?.isNewUser) {
      navigate("/entity_manager/space");
    }
  };

  const toggleAmenitySelection = (amenity) => {
    const updatedData = updatedAmenities.map((item) =>
      item._id === amenity._id
        ? {
            ...item,
            selected: !item.selected,
            status: item.selected ? "New" : item.status,
          }
        : item
    );
    setUpdatedAmenities(updatedData);

    if (amenity.selected) {
      dispatch(removeAmenity(amenity));
    } else {
      dispatch(addAmenity(amenity));
    }
  };

  const handleConfirmRemove = () => {
    if (confirmationModal.amenity) {
      toggleAmenitySelection(confirmationModal.amenity);
    }
    setConfirmationModal({ isOpen: false, amenity: null });
  };

  const handleCloseModal = () => {
    setConfirmationModal({ isOpen: false, amenity: null });
  };

  const handleBackClick = () => setConfirmOpen(true);
  const closeConfirmWindow = () => setConfirmOpen(false);

  if (isLoading || !entityDetails) {
    return (
      <div className="h-screen w-full flex justify-center items-center">
        <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Amenities" />

      <div className="w-full h-full min-h-screen bg-gray-100 p-3 lg:p-6">
        <div>
          {/* <Header
          title="Amenity Management"
          zIndex={40}
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        /> */}
        </div>
        <div>
          {entityDetails?.owner?.isNewUser && (
            <div>
              <button
                className="text-lg text hover:underline font-semibold"
                onClick={handleBackClick}
              >
                {"< "} Back
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {updatedAmenities.map((amenity) => (
              <AmenityAndSpaceCard
                key={amenity._id}
                isAmenitiesOrSpace="amenities"
                img={amenity.logo}
                title={amenity.title}
                handleClickAmenityOrSpace={() => handleClickAmenity(amenity)}
                selected={amenity.selected}
                status={amenity.status}
              />
            ))}
          </div>
          <ConfirmationModal
            isOpen={confirmationModal.isOpen}
            onClose={handleCloseModal}
            onConfirm={handleConfirmRemove}
            text={`Are you sure you want to remove this Amenity Type (${confirmationModal.amenity?.title})?`}
          />
          {entityDetails?.owner?.isNewUser && (
            <SaveAndNextButton
              label="Save and Next"
              navigationHandler={handleNextClick}
              type={""}
            />
          )}
          {!entityDetails?.owner?.isNewUser && (
            <SaveAndNextButton
              label="Save"
              navigationHandler={handleNextClick}
              type={""}
            />
          )}
        </div>
        <ToastContainer />
      </div>
    </>
  );
};

export default AmenitiesManagement;
