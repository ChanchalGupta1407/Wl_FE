import React, { useEffect, useState } from "react";
import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addAmenities, removeAmenity } from "../../../../restaurantSlice";
import { useGetAmenityMasterDataQuery } from "../../../services/Restaurant Manager/amenity/apiAmenity";
import SaveAndNextButton from "../../../components/SaveAndNextButton";

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const amenitiesInStore = useSelector(
    (store) => store.restaurantData.amenities
  );
  const restaurantDetails = useSelector((store) => store.restaurantData.user);

  const { data: masterData, error, isLoading } = useGetAmenityMasterDataQuery();

  const [selectedAmenities, setSelectedAmenities] = useState(amenitiesInStore);

  const addOrRemoveAmenity = (amenity) => {
    if (amenitiesInStore.includes(amenity)) {
      dispatch(removeAmenity(amenity));
    } else {
      dispatch(addAmenities(amenity));
    }
  };

  const handleClickAmenity = (amenity) => {
    setSelectedAmenities((prevItems) => {
      if (selectedAmenities.includes(amenity)) {
        return selectedAmenities.filter((item) => item != amenity);
      } else {
        return [...prevItems, amenity];
      }
    });
  };
  const handleNextClick = () => {
    navigate("/restaurant_manager/space");
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/profile");
  };

  const amenities = masterData?.data;

  if (isLoading || !restaurantDetails) {
    return <div>Loading...</div>;
  }

  return (
    <div className="w-full h-full min-h-screen bg-gray-100">
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Amenity Management
        </h2>
      </div>
      <div className="mx-44 my-10">
        <div>
          <button
            className="text-lg text-red-800 hover:underline font-semibold"
            onClick={handleBackClick}
          >
            {"< "} Back
          </button>
        </div>
        <div className="p-4 flex flex-wrap justify-start">
          {amenities &&
            amenities.map((amenity) => (
              <AmenityAndSpaceCard
                key={amenity.title}
                isAmenitiesOrSpace="amenities"
                img={amenity.logo}
                title={amenity.title}
                addOrRemoveAmenityOrSpace={addOrRemoveAmenity}
                handleClickAmenityOrSpace={() => handleClickAmenity(amenity)}
                selectedAmenitiesOrSpace={selectedAmenities}
              />
            ))}
        </div>

        {restaurantDetails.newUser && (
          <SaveAndNextButton
            label="Save and Next"
            navigationHandler={handleNextClick}
            type={""}
          />
        )}
        {!restaurantDetails.newUser && (
          <SaveAndNextButton label="Save" navigationHandler={""} type={""} />
        )}
      </div>
    </div>
  );
};

export default AmenitiesManagement;
