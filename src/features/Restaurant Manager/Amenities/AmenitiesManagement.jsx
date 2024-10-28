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
  const [showAlert, setShowAlert] = useState(false);

  const amenitiesInStore =
    useSelector((store) => store.restaurantData.user.amenities) || [];
  const restaurantDetails = useSelector((store) => store.restaurantData.user);
  const { data: masterData, error, isLoading } = useGetAmenityMasterDataQuery();
  const [selectedAmenities, setSelectedAmenities] = useState(amenitiesInStore);
  const [updateRestaurantDetails] = useUpdateRestaurantDetailsMutation();

  useEffect(() => {
    if (!restaurantDetails || !window.localStorage.getItem("token")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantDetails, navigate]);

  useEffect(() => {
    const userDataInStore = JSON.parse(
      window.localStorage.getItem("User_Data")
    );
    userDataInStore && setSelectedAmenities(userDataInStore.amenities);
    userDataInStore && dispatch(addAmenities(userDataInStore.amenities));
  }, []);

  let selectedAmenitiesSet = [];
  if (selectedAmenities) {
    selectedAmenitiesSet = new Set(
      selectedAmenities.map((amenity) => amenity._id)
    );
  }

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

    if (restaurantDetails?.owner?.isNewUser) {
      navigate("/restaurant_manager/space");

    } else setShowAlert(true);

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

  useEffect(() => {
    if (showAlert) {
      const timer = setTimeout(() => {
        setShowAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

  if (isLoading || !restaurantDetails) {
    const loading = <div className="h-screen w-full flex justify-center items-center">
      <div>
        <img src="https://i.giphy.com/media/v1.Y2lkPTc5MGI3NjExdzNtenNyN2hqZXZtZzZyamVkZ3RvM3hiczBsMWNsa3J4bnZ2YzJicCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/MDrmyLuEV8XFOe7lU6/giphy.gif" className="h-[300px]" />
      </div>
    </div>;

    return loading;
  }


  return (
    <div className="w-full h-full min-h-screen bg-gray-100">
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Amenity Management
        </h2>
      </div>
      <div className="my-4 mx-6">
        {restaurantDetails?.owner?.isNewUser && <div>
          <button
            className="text-lg text-[#20B08E] hover:underline font-semibold"
            onClick={handleBackClick}
          >
            {"< "} Back
          </button>
        </div>}
        <div className="flex justify-center flex-wrap md:flex md:flex-wrap md:justify-start">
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

        {restaurantDetails?.owner?.isNewUser && (
          <SaveAndNextButton
            label="Save and Next"
            navigationHandler={handleNextClick}
            type={""}
          />
        )}
        {!restaurantDetails?.owner?.isNewUser && (
          <SaveAndNextButton
            label="Save"
            navigationHandler={handleNextClick}
            type={""}
          />
        )}
      </div>
      {showAlert && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-green-600 text-white font-bold px-4 py-2 rounded">
          Your changes have been updated !
        </div>
      )}
    </div>
  );
};

export default AmenitiesManagement;
