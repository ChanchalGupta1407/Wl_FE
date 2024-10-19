import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import { addSpace, addAllSpaces, removeSpace } from "../../../../restaurantSlice";
import { useGetSpaceMasterDataQuery } from "../../../services/spaceTypes/apiSpaceTypes";
import SaveAndNextButton from "../../../components/SaveAndNextButton";
import { useUpdateRestaurantDetailsMutation } from "../../../services/Restaurant Manager/Restaurants/apiRestaurant";

const SpacesManagement = () => {
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const spacesInStore = useSelector((store) => store.restaurantData.user.spacetypes) || [];
  const restaurantDetails = useSelector((store) => store.restaurantData.user);

  console.log(">>> spacesInStore: ", spacesInStore);

  const { data: masterData, error, isLoading } = useGetSpaceMasterDataQuery();
  const [selectedSpaces, setSelectedSpaces] = useState(spacesInStore);

  const [updateRestaurantDetails] = useUpdateRestaurantDetailsMutation();

  useEffect(() => {
    const userDataInStore = JSON.parse(
      window.localStorage.getItem("User_Data")
    );
    // addAllSpaces(userDataInStore.spacetypes);
    setSelectedSpaces(userDataInStore.spacetypes);
    dispatch(addAllSpaces(userDataInStore.spacetypes));
  }, []);

  let selectedSpacesSet = [];
  if (selectedSpaces) {
    selectedSpacesSet = new Set(
      selectedSpaces.map((space) => space._id)
    );
  }

  console.log(">>>> selectedSpacesSet: ", selectedSpacesSet);

  const handleClickSpace = (space) => {
    if (space.selected) {
      const filteredSpaces = selectedSpaces.filter(
        (item) => item._id != space._id
      );
      setSelectedSpaces(filteredSpaces);
      dispatch(removeSpace(space));
    } else {
      // add new space
      setSelectedSpaces([...selectedSpaces, space]);
      dispatch(addSpace(space));
    }
  };

  const handleFinishClick = () => {
    const spaceIds = [];
    selectedSpaces.forEach((item) => {
      spaceIds.push(item._id);
    });
    const body = {
      spacetypes: spaceIds,
    };
    // update in mongo
    updateRestaurantDetails(body);

    // update localstorage
    const localStorageData = JSON.parse(
      window.localStorage.getItem("User_Data")
    );
    localStorageData.spacetypes = selectedSpaces;
    window.localStorage.setItem("User_Data", JSON.stringify(localStorageData));

    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
      navigate('/restaurant_manager/tableManagement');
    }, 4000);
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/amenity");
  };

  const spaces = masterData?.data;
  const updatedSpaces = [];
  // update selection flag in all spaces list
  spaces && spaces.forEach((space) => {
    if (selectedSpacesSet.has(space._id)) {
      updatedSpaces.push({ ...space, selected: true });
    } else {
      updatedSpaces.push({ ...space, selected: false });
    }
  });

  if (isLoading || !restaurantDetails) {
    return <div>Loading...</div>;
  }

  console.log(">>>> updatedSpaces: ", updatedSpaces);

  return (
    <div className="w-full min-h-screen">
      <div className="sticky top-0 z-20 bg-white shadow-xl  border-b-2 border-t-2 border-r-2 border-gray-400">
        <h2 className="text-3xl text-black text-center font-bold  pt-3 mb-4">
          Space Management
        </h2>
      </div>
      <div className="mx-44 my-10">
        <div>
          <button
            className="text-lg text-red-800 hover:underline font-semibold"
            onClick={handleBackClick}
          >
            {" "}
            {"< "} Back
          </button>
        </div>
        <div className="p-4 flex flex-wrap justify-start">
          {updatedSpaces && updatedSpaces.map((space) => (
            <AmenityAndSpaceCard
              key={space.title}
              isAmenitiesOrSpace="spaces"
              img={space.logo}
              title={space.title}
              handleClickAmenityOrSpace={() => handleClickSpace(space)}
              selected={space.selected || false}
            />
          ))}
        </div>
        {restaurantDetails.newUser && <SaveAndNextButton label="Save and Next" navigationHandler={handleFinishClick} type={""}/>}
             {!restaurantDetails.newUser && <SaveAndNextButton label="Save" navigationHandler={""} type={""}/>}
      </div>
      {showAlert && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-green-600 text-white font-bold px-4 py-2 rounded">
          Your changes have been updated !
        </div>
      )}
    </div>
  );
};

export default SpacesManagement;
