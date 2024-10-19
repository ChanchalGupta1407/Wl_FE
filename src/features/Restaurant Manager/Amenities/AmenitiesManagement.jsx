import React, { useEffect, useState } from "react";
import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  addAmenities,
  addAmenity,
  removeAmenity,
} from "../../../../restaurantSlice";
import { useGetAmenityMasterDataQuery } from "../../../services/Restaurant Manager/amenity/apiAmenity";
import SaveAndNextButton from "../../../components/SaveAndNextButton";
import { useUpdateRestaurantDetailsMutation } from "../../../services/Restaurant Manager/Restaurants/apiRestaurant";

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const amenitiesInStore =
    useSelector((store) => store.restaurantData.user.amenities) || [];
  const restaurantDetails = useSelector((store) => store.restaurantData.user);
  const { data: masterData, error, isLoading } = useGetAmenityMasterDataQuery();
  const [selectedAmenities, setSelectedAmenities] = useState(amenitiesInStore);
  const [updateRestaurantDetails] = useUpdateRestaurantDetailsMutation();

  useEffect(() => {
    const userDataInStore = JSON.parse(
      window.localStorage.getItem("User_Data")
    );
    // console.log("userdatainstore: ", userDataInStore);
    // console.log("userdatainstore amenities: ", userDataInStore.amenities);
    setSelectedAmenities(userDataInStore.amenities);
    dispatch(addAmenities(userDataInStore.amenities));
  }, []);

  selectedAmenities && console.log("selected amenities", selectedAmenities);

  let selectedAmenitiesSet = [];
  if (selectedAmenities) {
    selectedAmenitiesSet = new Set(
      selectedAmenities.map((amenity) => amenity._id)
    );
  }
  // console.log(">>> selectedAmenitiesSet: ", selectedAmenitiesSet);

  const handleClickAmenity = (amenity) => {
    if (amenity.selected) {
      const filteredAmenity = selectedAmenities.filter(
        (item) => item._id != amenity._id
      );
      setSelectedAmenities(filteredAmenity);
      dispatch(removeAmenity(amenity));
    } else {
      // add new amenity
      setSelectedAmenities([...selectedAmenities, amenity]);
      dispatch(addAmenity(amenity));
    }
  };
  const handleNextClick = () => {
    const amenitiesIds = [];
    selectedAmenities.forEach((item) => {
      amenitiesIds.push(item._id);
    });

    const body = {
      amenities: amenitiesIds,
    };

    // update in mongo
    updateRestaurantDetails(body);

    // update localstorage
    const localStorageData = JSON.parse(
      window.localStorage.getItem("User_Data")
    );
    localStorageData.amenities = selectedAmenities;
    window.localStorage.setItem("User_Data", JSON.stringify(localStorageData));

    navigate("/restaurant_manager/space");
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/profile");
  };

  const amenities = masterData?.data;
  const updatedAmenities = [];

  // update selection flag in all amentities list
  amenities &&
    amenities.forEach((amenity) => {
      if (selectedAmenitiesSet.has(amenity._id)) {
        updatedAmenities.push({ ...amenity, selected: true });
      } else {
        updatedAmenities.push({ ...amenity, selected: false });
      }
    });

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
          {updatedAmenities &&
            updatedAmenities.map((amenity) => (
              <AmenityAndSpaceCard
                key={amenity.title}
                isAmenitiesOrSpace="amenities"
                img={amenity.logo}
                title={amenity.title}
                handleClickAmenityOrSpace={() => handleClickAmenity(amenity)}
                selected={amenity.selected || false}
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
          <SaveAndNextButton
            label="Save"
            navigationHandler={handleNextClick}
            type={""}
          />
        )}
      </div>
    </div>
  );
};

export default AmenitiesManagement;
